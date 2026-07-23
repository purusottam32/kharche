/** Local-timezone date helpers. Day boundaries follow the device clock. */

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** Local "YYYY-MM-DD" key for grouping entries by day. */
export function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, '0');
  const d = `${date.getDate()}`.padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayKey(): string {
  return dayKey(new Date());
}

export function isToday(iso: string): boolean {
  return dayKey(new Date(iso)) === todayKey();
}

/** "4:32 PM" */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h24 = d.getHours();
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const min = `${d.getMinutes()}`.padStart(2, '0');
  return `${h12}:${min} ${h24 < 12 ? 'AM' : 'PM'}`;
}

/** "11 Jul" */
export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTH_LABELS[d.getMonth()]}`;
}

export interface DaySlot {
  key: string;
  /** Single-letter-ish weekday label for chart axes. */
  label: string;
}

/** The last `n` calendar days ending today, oldest first — for the 7-day chart. */
export function lastNDays(n: number): DaySlot[] {
  const slots: DaySlot[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    slots.push({ key: dayKey(d), label: WEEKDAY_LABELS[d.getDay()] });
  }
  return slots;
}

/** Parse "HH:mm" into hour/minute for notification scheduling. */
export function parseTimeString(time: string): { hour: number; minute: number } {
  const [hour = 20, minute = 0] = time.split(':').map((p) => Number.parseInt(p, 10));
  return {
    hour: Number.isFinite(hour) ? hour : 20,
    minute: Number.isFinite(minute) ? minute : 0,
  };
}
