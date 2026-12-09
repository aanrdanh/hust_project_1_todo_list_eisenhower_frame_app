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
