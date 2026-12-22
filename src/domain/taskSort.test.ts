import { describe, expect, it } from 'vitest';
import type { Task, TimeBlock } from '../types/domain';
import { sortTasks } from './taskSort';

function makeBlock(overrides: Partial<TimeBlock> = {}): TimeBlock {
  return {
    id: 'block-1',
    date: '2026-12-24',
    startTime: '09:00',
    endTime: '11:00',
    type: 'high',
    title: null,
    sourceBlockId: null,
    ...overrides,
  };
}

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 'task-1',
    title: 'Sample task',
    quadrant: 1,
    estimatedMinutes: 30,
    deadline: null,
    status: 'active',
    blockId: null,
    carriedOver: false,
    parentTaskId: null,
    createdAt: '2026-12-24T08:00:00.000Z',
    completedAt: null,
    abandonedAt: null,
    ...overrides,
  };
}

describe('sortTasks', () => {
  it('puts scheduled tasks above overdue unscheduled tasks', () => {
    const block = makeBlock({ id: 'b1' });
    const overdue = makeTask({ id: 'overdue', deadline: '2026-12-20' });
    const scheduled = makeTask({ id: 'scheduled', blockId: 'b1' });

    const sorted = sortTasks([overdue, scheduled], [block]);
    expect(sorted.map((t) => t.id)).toEqual(['scheduled', 'overdue']);
  });

  it('orders scheduled tasks by block date/startTime and tie-breaks by createdAt', () => {
    const early = makeBlock({
      id: 'early',
      date: '2026-12-24',
      startTime: '09:00',
    });
    const late = makeBlock({
      id: 'late',
      date: '2026-12-24',
      startTime: '14:00',
    });
    const nextDay = makeBlock({
      id: 'next-day',
      date: '2026-12-25',
      startTime: '08:00',
    });

    const tNextDay = makeTask({ id: 't-next-day', blockId: 'next-day' });
    const tLate = makeTask({ id: 't-late', blockId: 'late' });
    const tEarlyNewer = makeTask({
      id: 't-early-newer',
      blockId: 'early',
      createdAt: '2026-12-24T09:00:00.000Z',
    });
    const tEarlyOlder = makeTask({
      id: 't-early-older',
      blockId: 'early',
      createdAt: '2026-12-24T07:00:00.000Z',
    });

    const sorted = sortTasks(
      [tNextDay, tLate, tEarlyNewer, tEarlyOlder],
      [early, late, nextDay],
    );
    expect(sorted.map((t) => t.id)).toEqual([
      't-early-older',
      't-early-newer',
      't-late',
      't-next-day',
    ]);
  });

  it('falls back dangling blockId tasks into the unscheduled bucket', () => {
    const realBlock = makeBlock({ id: 'real' });
    const dangling = makeTask({
      id: 'dangling',
      blockId: 'missing-block-id',
      deadline: '2026-12-24',
    });
    const scheduled = makeTask({ id: 'scheduled', blockId: 'real' });

    const sorted = sortTasks([dangling, scheduled], [realBlock]);
    expect(sorted.map((t) => t.id)).toEqual(['scheduled', 'dangling']);
  });

  it('orders unscheduled tasks by deadline ascending with nulls last and createdAt tie-break', () => {
    const noDeadlineNew = makeTask({
      id: 'null-new',
      deadline: null,
      createdAt: '2026-12-24T10:00:00.000Z',
    });
    const noDeadlineOld = makeTask({
      id: 'null-old',
      deadline: null,
      createdAt: '2026-12-24T06:00:00.000Z',
    });
    const future = makeTask({ id: 'future', deadline: '2026-12-28' });
    const todayNew = makeTask({
      id: 'today-new',
      deadline: '2026-12-24',
      createdAt: '2026-12-24T09:00:00.000Z',
    });
    const todayOld = makeTask({
      id: 'today-old',
      deadline: '2026-12-24',
      createdAt: '2026-12-24T07:00:00.000Z',
    });
    const overdue = makeTask({ id: 'overdue', deadline: '2026-12-20' });

    const sorted = sortTasks(
      [noDeadlineNew, future, todayNew, noDeadlineOld, overdue, todayOld],
      [],
    );
    expect(sorted.map((t) => t.id)).toEqual([
      'overdue',
      'today-old',
      'today-new',
      'future',
      'null-old',
      'null-new',
    ]);
  });

  it('does not mutate the input tasks array', () => {
    const tasks = [
      makeTask({ id: 'b', deadline: '2026-12-28' }),
      makeTask({ id: 'a', deadline: '2026-12-20' }),
    ];
    const originalOrder = tasks.map((t) => t.id);

    const sorted = sortTasks(tasks, []);
    expect(sorted.map((t) => t.id)).toEqual(['a', 'b']);
    expect(tasks.map((t) => t.id)).toEqual(originalOrder);
  });
});
