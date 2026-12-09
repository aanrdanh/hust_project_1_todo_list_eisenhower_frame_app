import type { Task, TimeBlock } from '../types/domain';

export function sortTasks(tasks: Task[], timeBlocks: TimeBlock[]): Task[] {
  const blockMap = new Map<string, TimeBlock>(timeBlocks.map((b) => [b.id, b]));

  return [...tasks].sort((a, b) => {
    const blockA = a.blockId ? blockMap.get(a.blockId) : undefined;
    const blockB = b.blockId ? blockMap.get(b.blockId) : undefined;

    if (blockA && !blockB) return -1;
    if (!blockA && blockB) return 1;

    if (blockA && blockB) {
      const keyA = `${blockA.date}T${blockA.startTime}`;
      const keyB = `${blockB.date}T${blockB.startTime}`;
      const timeCmp = keyA.localeCompare(keyB);
      if (timeCmp !== 0) return timeCmp;
      return a.createdAt.localeCompare(b.createdAt);
    }

    if (a.deadline && !b.deadline) return -1;
    if (!a.deadline && b.deadline) return 1;
    if (a.deadline && b.deadline) {
      const deadlineCmp = a.deadline.localeCompare(b.deadline);
      if (deadlineCmp !== 0) return deadlineCmp;
    }

    return a.createdAt.localeCompare(b.createdAt);
  });
}
