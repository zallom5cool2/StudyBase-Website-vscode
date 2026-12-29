import type { Break } from "../queries/breaks";
import type { Exam } from "../queries/exams";
import type { Task } from "../queries/tasks";
import { addDays, daysBetween, isPast, isWeekend, todayKey, weekStart } from "./dates";

export const KIND_LABEL: Record<string, string> = {
  homework: "Homework",
  assignment: "Assignment",
  project: "Project",
  revision: "Revision",
};

export const KIND_COLOR: Record<string, string> = {
  homework: "#8CE8FF",
  assignment: "#FFC663",
  project: "#5CE6A8",
  revision: "#B79CFF",
};

export const LEVEL_LABEL: Record<string, string> = {
  perfect: "Perfect",
  high: "High",
  mid: "Mid",
  low: "Low",
};

export const LEVEL_COLOR: Record<string, string> = {
  perfect: "#5CE6A8",
  high: "#8CE8FF",
  mid: "#FFC663",
  low: "#FF6B6B",
};

export const PRIORITY_COLOR: Record<string, string> = {
  low: "#7E97A5",
  normal: "#8CE8FF",
  high: "#FF6B6B",
};

export const SUBJECT_PALETTE = [
  "#8CE8FF",
  "#5CE6A8",
  "#FFC663",
  "#FF6B6B",
  "#B79CFF",
  "#7FD4FF",
  "#FF9E7A",
  "#9BE870",
];

/**
 * Pinned tasks float to the top of any list, keeping the caller's existing order
 * within each group. The API already returns pinned-first, but every page then
 * filters and re-sorts locally, which threw that ordering away — so every list
 * runs through this.
 */
export function sortPinnedFirst<T extends { pinned: boolean }>(tasks: T[]): T[] {
  return [...tasks].sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function tasksOn(tasks: Task[], key: string): Task[] {
  return sortPinnedFirst(tasks.filter((t) => t.dueDate === key));
}

export function openTasks(tasks: Task[]): Task[] {
  return sortPinnedFirst(tasks.filter((t) => !t.completed));
}

export function overdueTasks(tasks: Task[], today = todayKey()): Task[] {
  return sortPinnedFirst(
    tasks.filter((t) => !t.completed && isPast(t.dueDate, today)),
  );
}

export function progress(tasks: Task[]): {
  done: number;
  total: number;
  pct: number;
} {
  const total = tasks.length;
  const done = tasks.filter((t) => t.completed).length;
  return { done, total, pct: total === 0 ? 0 : (done / total) * 100 };
}

/** Tasks that matter tonight: flagged for tonight, due today, or overdue. */
export function tonightTasks(tasks: Task[], today = todayKey()): Task[] {
  return tasks
    .filter(
      (t) =>
        !t.completed &&
        (t.tonight || t.dueDate === today || isPast(t.dueDate, today)),
    )
    .sort((a, b) => {
      const rank = (t: Task) =>
        (isPast(t.dueDate, today) ? 0 : t.tonight ? 1 : 2) +
        (t.priority === "high" ? -0.5 : 0);
      return (
        // Pinned wins over overdue/tonight ranking — an explicit pin is the
        // strongest signal Selim can give a task.
        Number(b.pinned) - Number(a.pinned) ||
        rank(a) - rank(b) ||
        a.dueDate.localeCompare(b.dueDate)
      );
    });
}

export function nextExams(exams: Exam[], today = todayKey()): Exam[] {
  return exams
    .filter((e) => daysBetween(today, e.date) >= 0)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Nearest upcoming (or currently running) break of a given kind. */
export function nextBreak(
  breaks: Break[],
  kind: "break" | "summer",
  today = todayKey(),
): Break | undefined {
  return breaks
    .filter((b) => b.kind === kind && daysBetween(today, b.endDate) >= 0)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
}

export function breakCountdown(
  b: Break | undefined,
  today = todayKey(),
): { days: number; running: boolean } | undefined {
  if (!b) return undefined;
  const toStart = daysBetween(today, b.startDate);
  if (toStart <= 0) return { days: Math.max(0, daysBetween(today, b.endDate)), running: true };
  return { days: toStart, running: false };
}

export function isWithinBreak(breaks: Break[], key: string): Break | undefined {
  return breaks.find((b) => key >= b.startDate && key <= b.endDate);
}

/** Streak of consecutive days (ending today) where every dated task was done. */
export function completionStreak(tasks: Task[], today = todayKey()): number {
  let streak = 0;
  for (let i = 0; i < 60; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, "0")}-${`${d.getDate()}`.padStart(2, "0")}`;
    const dayTasks = tasksOn(tasks, key);
    if (dayTasks.length === 0) {
      if (key === today) continue;
      break;
    }
    if (dayTasks.every((t) => t.completed)) streak++;
    else break;
  }
  return streak;
}

/** Simple XP model: 10 per finished task, plus a level every 100 XP. */
export function xpFor(tasks: Task[]): {
  xp: number;
  level: number;
  intoLevel: number;
} {
  const xp = tasks.filter((t) => t.completed).length * 10;
  return { xp, level: Math.floor(xp / 100), intoLevel: xp % 100 };
}

/**
 * School days (Sunday–Thursday, minus any break days) from `from` up to and
 * including `to`. Returns 0 when `to` is already in the past.
 */
export function schoolDaysBetween(
  from: string,
  to: string,
  breaks: Break[] = [],
): number {
  if (daysBetween(from, to) < 0) return 0;
  let count = 0;
  let key = from;
  for (let i = 0; i <= 400; i++) {
    if (daysBetween(key, to) < 0) break;
    if (!isWeekend(key) && !isWithinBreak(breaks, key)) count++;
    key = addDays(key, 1);
  }
  return count;
}

/** School days left in the current school week (today through Thursday). */
export function schoolDaysLeftThisWeek(
  breaks: Break[] = [],
  today = todayKey(),
): number {
  const start = weekStart(today);
  const thursday = addDays(start, 4);
  return schoolDaysBetween(today, thursday, breaks);
}
