import { describe, expect, it } from 'vitest';
import {
  BLOCK_GAP_PX,
  DEFAULT_HOUR_HEIGHT_PX,
  DEFAULT_SCROLL_HOUR,
  MIN_BLOCK_HEIGHT_PX,
  formatMinutesToHHMM,
  generateTimeOptions,
  getBlockGeometry,
  getCurrentTimeOffsetPx,
  getInitialScrollTopPx,
  getPrefillRangeForHour,
  getTimelineHeightPx,
} from './timelineUtils';

describe('formatMinutesToHHMM', () => {
  it('truncates non-multiples of 60 and fractional minutes safely', () => {
    expect(formatMinutesToHHMM(75)).toBe('01:15');
    expect(formatMinutesToHHMM(75.9)).toBe('01:15');
  });

  it('clamps boundaries to [0, 1440]', () => {
    expect(formatMinutesToHHMM(0)).toBe('00:00');
    expect(formatMinutesToHHMM(1440)).toBe('24:00');
    expect(formatMinutesToHHMM(-15)).toBe('00:00');
    expect(formatMinutesToHHMM(1600)).toBe('24:00');
  });
});

describe('generateTimeOptions', () => {
  it('generates inclusive 15-minute options', () => {
    expect(generateTimeOptions(0, 60)).toEqual([
      '00:00',
      '00:15',
      '00:30',
      '00:45',
      '01:00',
    ]);
  });

  it('returns empty array when stepMinutes <= 0 to prevent infinite loops', () => {
    expect(generateTimeOptions(0, 60, 0)).toEqual([]);
    expect(generateTimeOptions(0, 60, -15)).toEqual([]);
  });
});

describe('getTimelineHeightPx', () => {
  it('returns 24 * hourHeightPx for default and custom zoom levels', () => {
    expect(getTimelineHeightPx()).toBe(24 * DEFAULT_HOUR_HEIGHT_PX);
    expect(getTimelineHeightPx(64)).toBe(1536);
  });
});

describe('getBlockGeometry', () => {
  it('applies top and height visual gap inset for standard blocks', () => {
    expect(getBlockGeometry('09:00', '11:00', 96)).toEqual({
      topPx: 9 * 96 + BLOCK_GAP_PX / 2,
      heightPx: 2 * 96 - BLOCK_GAP_PX,
    });
  });

  it('enforces MIN_BLOCK_HEIGHT_PX floor for legacy ultra-short blocks', () => {
    expect(getBlockGeometry('09:00', '09:05', 96)).toEqual({
      topPx: 9 * 96 + BLOCK_GAP_PX / 2,
      heightPx: MIN_BLOCK_HEIGHT_PX,
    });
  });

  it('clamps inverted time ranges safely', () => {
    expect(getBlockGeometry('11:00', '09:00', 96)).toEqual({
      topPx: 11 * 96 + BLOCK_GAP_PX / 2,
      heightPx: MIN_BLOCK_HEIGHT_PX,
    });
  });
});

describe('getPrefillRangeForHour', () => {
  it('returns a 1-hour range including the 23 -> 24:00 midnight edge', () => {
    expect(getPrefillRangeForHour(9)).toEqual({
      startTime: '09:00',
      endTime: '10:00',
    });
    expect(getPrefillRangeForHour(23)).toEqual({
      startTime: '23:00',
      endTime: '24:00',
    });
  });

  it('clamps out-of-bounds hours into [0, 23]', () => {
    expect(getPrefillRangeForHour(-3)).toEqual({
      startTime: '00:00',
      endTime: '01:00',
    });
    expect(getPrefillRangeForHour(25)).toEqual({
      startTime: '23:00',
      endTime: '24:00',
    });
  });
});

describe('getCurrentTimeOffsetPx', () => {
  it('maps local time of day proportionally onto timeline pixels', () => {
    expect(getCurrentTimeOffsetPx(new Date(2026, 11, 24, 0, 0), 96)).toBe(0);
    expect(getCurrentTimeOffsetPx(new Date(2026, 11, 24, 12, 30), 96)).toBe(
      1200,
    );
  });
});

describe('getInitialScrollTopPx', () => {
  it('defaults to DEFAULT_SCROLL_HOUR when empty or all blocks start later', () => {
    const defaultTop = DEFAULT_SCROLL_HOUR * DEFAULT_HOUR_HEIGHT_PX;
    expect(getInitialScrollTopPx([], DEFAULT_HOUR_HEIGHT_PX)).toBe(defaultTop);
    expect(
      getInitialScrollTopPx([{ startTime: '09:00' }], DEFAULT_HOUR_HEIGHT_PX),
    ).toBe(defaultTop);
  });

  it('scrolls up when a block starts before 06:00', () => {
    expect(getInitialScrollTopPx([{ startTime: '04:30' }], 96)).toBe(432);
  });
});
