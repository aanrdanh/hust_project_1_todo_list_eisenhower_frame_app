import { STORAGE_KEY, createDefaultAppState } from '../config/defaults';
import type { AppState, Task } from '../types/domain';

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultAppState();
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      parsed !== null &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed) &&
      'tasks' in parsed &&
      'timeBlocks' in parsed &&
      'meta' in parsed &&
      Array.isArray(parsed.tasks) &&
      Array.isArray(parsed.timeBlocks) &&
      parsed.meta !== null &&
      typeof parsed.meta === 'object' &&
      !Array.isArray(parsed.meta)
    ) {
      const rawMeta = parsed.meta as Record<string, unknown>;
      const dismissedGhosts =
        rawMeta.dismissedGhosts !== null &&
        typeof rawMeta.dismissedGhosts === 'object' &&
        !Array.isArray(rawMeta.dismissedGhosts)
          ? (rawMeta.dismissedGhosts as Record<string, string[]>)
          : {};
      const lastReviewedDate =
        typeof rawMeta.lastReviewedDate === 'string' ? rawMeta.lastReviewedDate : null;

      return {
        tasks: parsed.tasks.map((rawTask) => {
          const t = rawTask as Record<string, unknown>;
          return {
            ...t,
            completedAt: typeof t.completedAt === 'string' ? t.completedAt : null,
            abandonedAt: typeof t.abandonedAt === 'string' ? t.abandonedAt : null,
          } as Task;
        }),
        timeBlocks: parsed.timeBlocks,
        meta: {
          dismissedGhosts,
          lastReviewedDate,
        },
      };
    }

    console.warn('Invalid stored app state shape; falling back to default.');
    return createDefaultAppState();
  } catch (error) {
    console.warn('Failed to load storage:', error);
    return createDefaultAppState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save app state:', error);
  }
}
