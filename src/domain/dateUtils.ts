import type { TimeBlock } from "../types/domain";

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatHeaderDate(date = new Date()): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatShortDeadline(dateStr: string): {
  label: string;
  isOverdue: boolean;
  isToday: boolean;
} {
  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  if (dateStr === today) {
    return { label: 'Today', isOverdue: false, isToday: true };
  }
  if (dateStr === tomorrow) {
    return { label: 'Tmr', isOverdue: false, isToday: false };
  }

  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  const label = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return {
    label,
    isOverdue: dateStr < today,
    isToday: false,
  };
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`;
}

export function parseLocalDate(dateStr: string):Date {
  const parsed = dateStr.split("-").map(Number);
  const year = parsed[0];
  const month = parsed[1];
  const day = parsed[2];
  return new Date(year, month-1, day);
}

export function shiftDate (dateStr:string, deltaDays:number):string {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + deltaDays);
  const year = d.getFullYear();
  const month = String(d.getMonth()+1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
export function timeToMinutes(hhmm:string):number {
  const [hour, minute] = hhmm.split(":").map(Number);
  const time = hour*60+minute;
  return time;
}
export function getBlockDurationMinutes(startTime:string, endTime:string):number {
  return (timeToMinutes(endTime)-timeToMinutes(startTime));
}
export function findOverlappingBlock(timeBlocks: TimeBlock[], candidate: {date:string, startTime: string, endTime: string}, ignoreBlockId?: string): TimeBlock | undefined {
  for (const timeBlock of timeBlocks) {
    if(timeBlock.id === ignoreBlockId) continue;
    if(timeBlock.date === candidate.date) {
      if(timeToMinutes(timeBlock.startTime) < timeToMinutes(candidate.endTime) && timeToMinutes(candidate.startTime) < timeToMinutes(timeBlock.endTime)) {
        return timeBlock;
      }
    }
  }
}
