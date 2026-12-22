import { describe, expect, it } from 'vitest';
import type { TimeBlock } from '../types/domain';
import {
  findOverlappingBlock,
  formatDuration,
  getBlockDurationMinutes,
  parseLocalDate,
  shiftDate,
  timeToMinutes,
} from './dateUtils';

function makeBlock(overrides: Partial<TimeBlock> = {}): TimeBlock {
  return {
    id: 'block-1',
    date: '2026-12-24',
    startTime: '09:00',
    endTime: '10:00',
    type: 'high',
    title: null,
    sourceBlockId: null,
    ...overrides,
  };
}

describe('parseLocalDate', () => {
  it('parses YYYY-MM-DD in local time without UTC drift', () => {
    const parsed = parseLocalDate('2026-12-24');
    expect(parsed.getFullYear()).toBe(2026);
    expect(parsed.getMonth()).toBe(11);
    expect(parsed.getDate()).toBe(24);
  });
});

describe('shiftDate', () => {
  it('shifts forward and backward within a month', () => {
    expect(shiftDate('2026-12-24', 2)).toBe('2026-12-26');
    expect(shiftDate('2026-12-24', -3)).toBe('2026-12-21');
  });

  it('handles month-end, year-end, and leap-year rollovers', () => {
    expect(shiftDate('2026-01-31', 1)).toBe('2026-02-01');
    expect(shiftDate('2026-12-31', 1)).toBe('2027-01-01');
    expect(shiftDate('2026-01-01', -1)).toBe('2025-12-31');
    expect(shiftDate('2024-02-28', 1)).toBe('2024-02-29');
    expect(shiftDate('2024-02-29', 1)).toBe('2024-03-01');
  });
});

describe('timeToMinutes and getBlockDurationMinutes', () => {
  it('converts HH:mm strings including 00:00 and 24:00', () => {
    expect(timeToMinutes('00:00')).toBe(0);
    expect(timeToMinutes('09:30')).toBe(570);
    expect(timeToMinutes('24:00')).toBe(1440);
  });

  it('computes positive, zero, and negative durations', () => {
    expect(getBlockDurationMinutes('09:00', '11:30')).toBe(150);
    expect(getBlockDurationMinutes('09:00', '09:00')).toBe(0);
    expect(getBlockDurationMinutes('14:00', '13:00')).toBe(-60);
  });
});

describe('formatDuration', () => {
  it('formats minutes, exact hours, and mixed hour/minute durations', () => {
    expect(formatDuration(45)).toBe('45m');
    expect(formatDuration(120)).toBe('2h');
    expect(formatDuration(90)).toBe('1h 30m');
  });
});

describe('findOverlappingBlock', () => {
  const existing = makeBlock({
    id: 'existing',
    date: '2026-12-24',
    startTime: '09:00',
    endTime: '10:00',
  });

  it('treats touching half-open intervals as non-overlapping', () => {
    expect(
      findOverlappingBlock([existing], {
        date: '2026-12-24',
        startTime: '10:00',
        endTime: '11:00',
      }),
    ).toBeUndefined();

    expect(
      findOverlappingBlock([existing], {
        date: '2026-12-24',
        startTime: '08:00',
        endTime: '09:00',
      }),
    ).toBeUndefined();
  });

  it('detects partial and containing overlaps', () => {
    expect(
      findOverlappingBlock([existing], {
        date: '2026-12-24',
        startTime: '09:30',
        endTime: '10:30',
      }),
    ).toEqual(existing);

    expect(
      findOverlappingBlock([existing], {
        date: '2026-12-24',
        startTime: '08:00',
        endTime: '12:00',
      }),
    ).toEqual(existing);
  });

  it('ignores blocks on different dates', () => {
    expect(
      findOverlappingBlock([existing], {
        date: '2026-12-25',
        startTime: '09:00',
        endTime: '10:00',
      }),
    ).toBeUndefined();
  });

  it('excludes ignoreBlockId while still catching collisions with other blocks', () => {
    const other = makeBlock({
      id: 'other',
      date: '2026-12-24',
      startTime: '10:00',
      endTime: '11:00',
    });

    expect(
      findOverlappingBlock(
        [existing, other],
        {
          date: '2026-12-24',
          startTime: '09:00',
          endTime: '10:00',
        },
        'existing',
      ),
    ).toBeUndefined();

    expect(
      findOverlappingBlock(
        [existing, other],
        {
          date: '2026-12-24',
          startTime: '09:30',
          endTime: '10:30',
        },
        'existing',
      ),
    ).toEqual(other);
  });
});
