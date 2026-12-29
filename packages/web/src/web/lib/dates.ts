/**
 * All dates in the app are plain local "YYYY-MM-DD" strings so nothing
 * shifts between the iPhone, iPad and MacBook. Every helper here works on
 * that format or on a local Date built at midnight.
 */

const DAY_MS = 86_400_000;

export const WEEKDAY_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
export const WEEKDAY_LONG = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const MONTH_LONG = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** Egypt: the weekend is Friday + Saturday. */
export const WEEKEND_DAYS = [5, 6];

export function toKey(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

export function todayKey(): string {
  return toKey(new Date());
}

export function monthKey(date: Date = new Date()): string {
  return toKey(date).slice(0, 7);
}

export function addDays(key: string, days: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
}

/** Whole days from a → b (negative when b is in the past). */
export function daysBetween(a: string, b: string): number {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / DAY_MS);
}

export function isPast(key: string, today = todayKey()): boolean {
  return daysBetween(today, key) < 0;
}

export function dayOfWeek(key: string): number {
  return fromKey(key).getDay();
}

export function isWeekend(key: string): boolean {
  return WEEKEND_DAYS.includes(dayOfWeek(key));
}

/** "Thursday, 12 August 2026" */
export function longDate(key: string): string {
  const d = fromKey(key);
  return `${WEEKDAY_LONG[d.getDay()]}, ${d.getDate()} ${MONTH_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** "12 Aug" */
export function shortDate(key: string): string {
  const d = fromKey(key);
  return `${d.getDate()} ${MONTH_LONG[d.getMonth()].slice(0, 3)}`;
}

/** Sunday-start week containing `key` (school week in Egypt runs Sun–Thu). */
export function weekStart(key: string): string {
  return addDays(key, -dayOfWeek(key));
}

export function weekKeys(key: string): string[] {
  const start = weekStart(key);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/** Days until the next Friday. 0 when it is already the weekend. */
export function daysToWeekend(today = todayKey()): number {
  const dow = dayOfWeek(today);
  if (WEEKEND_DAYS.includes(dow)) return 0;
  return 5 - dow;
}

/** 6x7 grid of date keys covering the month of `key`, Sunday-first. */
export function monthMatrix(key: string): string[] {
  const first = fromKey(key);
  first.setDate(1);
  const start = addDays(toKey(first), -first.getDay());
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export function shiftMonth(key: string, delta: number): string {
  const d = fromKey(`${key.slice(0, 7)}-01`);
  d.setMonth(d.getMonth() + delta);
  return toKey(d);
}

export function relativeLabel(key: string, today = todayKey()): string {
  const diff = daysBetween(today, key);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  if (diff < 0) return `${Math.abs(diff)} days ago`;
  return `in ${diff} days`;
}

export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  // 06:00-12:00 morning, 12:01-19:00 afternoon, 19:01-05:59 evening
  if (h < 6) return "Good Evening";
  if (h < 12) return "Good Morning";
  if (h === 12) return now.getMinutes() === 0 ? "Good Morning" : "Good Afternoon";
  if (h < 19) return "Good Afternoon";
  if (h === 19) return now.getMinutes() === 0 ? "Good Afternoon" : "Good Evening";
  return "Good Evening";
}

export function clockTime(now: Date = new Date()): string {
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
