import { describe, expect, it } from 'vitest';
import { findOverlappingBlock, getBlockDurationMinutes } from './dateUtils';
import { createDemoAppState } from './demoData';

describe('createDemoAppState', () => {
  const BASE_DATE = '2026-12-24';

  it('is deterministic and spans yesterday, today, and tomorrow', () => {
    const first = createDemoAppState(BASE_DATE);
    const second = createDemoAppState(BASE_DATE);

    expect(first).toEqual(second);

    const dates = new Set(first.timeBlocks.map((b) => b.date));
    expect(dates.has('2026-12-23')).toBe(true);
    expect(dates.has('2026-12-24')).toBe(true);
    expect(dates.has('2026-12-25')).toBe(true);
  });

  it('enforces valid durations, zero overlaps, and title rules for every TimeBlock', () => {
    const state = createDemoAppState(BASE_DATE);

    for (const block of state.timeBlocks) {
      expect(getBlockDurationMinutes(block.startTime, block.endTime)).toBeGreaterThan(0);
      expect(
        findOverlappingBlock(state.timeBlocks, block, block.id),
      ).toBeUndefined();

      if (block.type === 'fixed') {
        expect(typeof block.title).toBe('string');
        expect(block.title?.trim().length).toBeGreaterThan(0);
      } else {
        expect(block.title).toBeNull();
      }
    }
  });

  it('enforces referential integrity and archive state invariants for every Task', () => {
    const state = createDemoAppState(BASE_DATE);
    const blockIds = new Set(state.timeBlocks.map((b) => b.id));

    for (const task of state.tasks) {
      if (task.blockId !== null) {
        expect(blockIds.has(task.blockId)).toBe(true);
      }

      if (task.status === 'completed') {
        expect(task.completedAt).not.toBeNull();
        expect(task.abandonedAt).toBeNull();
        expect(task.blockId).toBeNull();
      } else if (task.status === 'abandoned') {
        expect(task.abandonedAt).not.toBeNull();
        expect(task.completedAt).toBeNull();
        expect(task.blockId).toBeNull();
      } else {
        expect(task.completedAt).toBeNull();
        expect(task.abandonedAt).toBeNull();
      }
    }
  });

  it('showcases all energy types, density tiers, quadrants, inbox, and archive tabs', () => {
    const state = createDemoAppState(BASE_DATE);
    const todayBlocks = state.timeBlocks.filter((b) => b.date === BASE_DATE);
    const todayTypes = new Set(todayBlocks.map((b) => b.type));
    const todayDurations = todayBlocks.map((b) =>
      getBlockDurationMinutes(b.startTime, b.endTime),
    );

    expect(todayTypes).toEqual(new Set(['high', 'medium', 'low', 'fixed']));
    expect(todayDurations.some((d) => d === 15)).toBe(true);
    expect(todayDurations.some((d) => d === 30)).toBe(true);
    expect(todayDurations.some((d) => d >= 60)).toBe(true);

    const activeTasks = state.tasks.filter((t) => t.status === 'active');
    const quadrants = new Set(activeTasks.map((t) => t.quadrant));
    expect(quadrants).toEqual(new Set([1, 2, 3, 4, null]));
    expect(activeTasks.some((t) => t.blockId !== null)).toBe(true);
    expect(activeTasks.some((t) => t.blockId === null)).toBe(true);

    expect(state.tasks.some((t) => t.status === 'completed')).toBe(true);
    expect(state.tasks.some((t) => t.status === 'abandoned')).toBe(true);
  });
});
