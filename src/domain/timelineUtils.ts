import type { TimeBlock } from '../types/domain';
import { timeToMinutes } from './dateUtils';

export const TIMELINE_START_HOUR = 0;
export const TIMELINE_END_HOUR = 24;
export const DEFAULT_SCROLL_HOUR = 6;
export const ZOOM_LEVELS = [64, 96, 128] as const;
export const DEFAULT_HOUR_HEIGHT_PX = 96;
export const BLOCK_GAP_PX = 2;
export const MIN_BLOCK_HEIGHT_PX = 16;
export const TIME_STEP_MINUTES = 15;

const DAY_MINUTES = (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * 60;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const clamped = clamp(Math.floor(totalMinutes), 0, DAY_MINUTES);
  const hours = String(Math.floor(clamped / 60)).padStart(2, '0');
  const minutes = String(clamped % 60).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function generateTimeOptions(
  startMinutes: number,
  endMinutes: number,
  stepMinutes = TIME_STEP_MINUTES,
): string[] {
  if (stepMinutes <= 0) return [];
  const result: string[] = [];
  for (let i = startMinutes; i <= endMinutes; i += stepMinutes) {
    result.push(formatMinutesToHHMM(i));
  }
  return result;
}

export function getTimelineHeightPx(
  hourHeightPx = DEFAULT_HOUR_HEIGHT_PX,
): number {
  return (TIMELINE_END_HOUR - TIMELINE_START_HOUR) * hourHeightPx;
}

export function getBlockGeometry(
  startTime: string,
  endTime: string,
  hourHeightPx = DEFAULT_HOUR_HEIGHT_PX,
): { topPx: number; heightPx: number } {
  const startMin = clamp(timeToMinutes(startTime), 0, DAY_MINUTES);
  const endMin = clamp(timeToMinutes(endTime), startMin, DAY_MINUTES);
  const rawTop = (startMin / 60) * hourHeightPx;
  const rawHeight = ((endMin - startMin) / 60) * hourHeightPx;
  return {
    topPx: rawTop + BLOCK_GAP_PX / 2,
    heightPx: Math.max(rawHeight - BLOCK_GAP_PX, MIN_BLOCK_HEIGHT_PX),
  };
}

export function getPrefillRangeForHour(hour: number): {
  startTime: string;
  endTime: string;
} {
  const clampedHour = clamp(
    Math.floor(hour),
    TIMELINE_START_HOUR,
    TIMELINE_END_HOUR - 1,
  );
  return {
    startTime: formatMinutesToHHMM(clampedHour * 60),
    endTime: formatMinutesToHHMM((clampedHour + 1) * 60),
  };
}

export function getCurrentTimeOffsetPx(
  now: Date,
  hourHeightPx = DEFAULT_HOUR_HEIGHT_PX,
): number {
  return ((now.getHours() * 60 + now.getMinutes()) / 60) * hourHeightPx;
}

export function getInitialScrollTopPx(
  blocks: Pick<TimeBlock, 'startTime'>[],
  hourHeightPx = DEFAULT_HOUR_HEIGHT_PX,
): number {
  let targetMin = DEFAULT_SCROLL_HOUR * 60;
  for (const block of blocks) {
    const startMin = clamp(timeToMinutes(block.startTime), 0, DAY_MINUTES);
    if (startMin < targetMin) {
      targetMin = startMin;
    }
  }
  return (targetMin / 60) * hourHeightPx;
}
