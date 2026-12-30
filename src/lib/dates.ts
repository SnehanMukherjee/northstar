import {
  format,
  formatDistanceToNow,
  isToday,
  isTomorrow,
  isPast,
  startOfDay,
  parseISO,
} from 'date-fns';

/** Date helpers shared across modules. All inputs accept ISO strings or Date. */

function toDate(d: string | Date): Date {
  return typeof d === 'string' ? parseISO(d) : d;
}

/** "Today", "Tomorrow", or "Mon, Jan 5". */
export function friendlyDate(d: string | Date): string {
  const date = toDate(d);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEE, MMM d');
}

/** "3:30 PM". */
export function timeLabel(d: string | Date): string {
  return format(toDate(d), 'h:mm a');
}

/** "in 2 days" / "3 hours ago". */
export function relativeTime(d: string | Date): string {
  return formatDistanceToNow(toDate(d), { addSuffix: true });
}

/** True if a due date is before the start of today (overdue). */
export function isOverdue(d: string | Date | null): boolean {
  if (!d) return false;
  const date = toDate(d);
  return isPast(date) && !isToday(date);
}

export function todayISO(): string {
  return format(startOfDay(new Date()), 'yyyy-MM-dd');
}

export function isoNow(): string {
  return new Date().toISOString();
}

export { format, parseISO };
