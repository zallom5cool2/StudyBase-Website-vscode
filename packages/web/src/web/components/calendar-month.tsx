import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MONTH_LONG,
  WEEKDAY_SHORT,
  fromKey,
  isWeekend,
  monthMatrix,
  shiftMonth,
  todayKey,
} from "../lib/dates";
import { isWithinBreak } from "../lib/study";
import type { Break } from "../queries/breaks";
import type { Exam } from "../queries/exams";
import type { Subject } from "../queries/subjects";
import type { Task } from "../queries/tasks";
import { PixelButton } from "./ui/kit";

export function CalendarMonth({
  cursor,
  onCursorChange,
  selected,
  onSelect,
  tasks,
  exams,
  breaks,
  subjects,
}: {
  cursor: string;
  onCursorChange: (key: string) => void;
  selected: string;
  onSelect: (key: string) => void;
  tasks: Task[];
  exams: Exam[];
  breaks: Break[];
  subjects: Subject[];
}) {
  const today = todayKey();
  const grid = monthMatrix(cursor);
  const month = fromKey(cursor).getMonth();
  const subjectMap = new Map(subjects.map((s) => [s.id, s]));

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="pixel text-[13px] text-icebright uppercase">
          {MONTH_LONG[month]} {fromKey(cursor).getFullYear()}
        </div>
        <div className="flex items-center gap-1.5">
          <PixelButton
            variant="ghost"
            size="sm"
            aria-label="Previous month"
            onClick={() => onCursorChange(shiftMonth(cursor, -1))}
          >
            <ChevronLeft size={13} strokeWidth={2.6} />
          </PixelButton>
          <PixelButton
            variant="ghost"
            size="sm"
            onClick={() => {
              onCursorChange(today);
              onSelect(today);
            }}
          >
            Today
          </PixelButton>
          <PixelButton
            variant="ghost"
            size="sm"
            aria-label="Next month"
            onClick={() => onCursorChange(shiftMonth(cursor, 1))}
          >
            <ChevronRight size={13} strokeWidth={2.6} />
          </PixelButton>
        </div>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1">
        {WEEKDAY_SHORT.map((d, i) => (
          <div
            key={d}
            className={cn(
              "pixel py-1 text-center text-[9px]",
              i >= 5 ? "text-ice/70" : "text-fgmuted",
            )}
          >
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {grid.map((key) => {
          const d = fromKey(key);
          const inMonth = d.getMonth() === month;
          const isToday = key === today;
          const past = key < today;
          const isSelected = key === selected;
          const dayTasks = tasks.filter((t) => t.dueDate === key);
          const dayExams = exams.filter((e) => e.date === key);
          const brk = isWithinBreak(breaks, key);
          const allDone =
            dayTasks.length > 0 && dayTasks.every((t) => t.completed);

          return (
            <button
              type="button"
              key={key}
              onClick={() => onSelect(key)}
              className={cn(
                "relative h-[62px] overflow-hidden rounded-[3px] border p-1.5 text-left transition-all duration-150 sm:h-[76px]",
                inMonth
                  ? "border-edge bg-panel2/70"
                  : "border-transparent bg-panel/30 opacity-40",
                isSelected && "border-ice/70 shadow-[0_0_0_1px_rgba(140,232,255,.45)]",
                isToday && "bg-ice/12",
                isWeekend(key) && inMonth && !isToday && "bg-[#0a1c22]/70",
              )}
              style={
                brk && inMonth
                  ? {
                      backgroundImage:
                        "repeating-linear-gradient(135deg, rgba(92,230,168,.14) 0 6px, transparent 6px 12px)",
                    }
                  : undefined
              }
            >
              <div className="flex items-start justify-between">
                <span
                  className={cn(
                    "pixel text-[11px]",
                    isToday
                      ? "ice-glow text-ice"
                      : past
                        ? "text-fgmuted/55"
                        : "text-fg",
                  )}
                >
                  {d.getDate()}
                </span>
                {dayExams.length > 0 ? (
                  <span className="block h-2 w-2 bg-gold shadow-[0_0_8px_var(--color-gold)]" />
                ) : null}
              </div>

              <div className="mt-1 flex flex-wrap gap-[3px]">
                {dayTasks.slice(0, 6).map((t) => (
                  <span
                    key={t.id}
                    className="block h-[5px] w-[5px]"
                    style={{
                      background: t.completed
                        ? "#2b4150"
                        : t.subjectId
                          ? (subjectMap.get(t.subjectId)?.color ?? "#8CE8FF")
                          : "#8CE8FF",
                    }}
                  />
                ))}
                {dayTasks.length > 6 ? (
                  <span className="pixel text-[8px] text-fgmuted">
                    +{dayTasks.length - 6}
                  </span>
                ) : null}
              </div>

              {allDone && past ? (
                <span className="pixel absolute right-1 bottom-1 text-[8px] text-emerald2">
                  CLEAR
                </span>
              ) : null}

              {/* passed days get crossed off */}
              {past && inMonth ? (
                <span
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to bottom right, transparent calc(50% - 1px), rgba(126,151,165,.4) 50%, transparent calc(50% + 1px))",
                  }}
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        {[
          { c: "#8CE8FF", l: "Task" },
          { c: "#FFC663", l: "Exam" },
          { c: "#5CE6A8", l: "Break" },
          { c: "#2b4150", l: "Done" },
        ].map((i) => (
          <span key={i.l} className="flex items-center gap-1.5">
            <span className="block h-2 w-2" style={{ background: i.c }} />
            <span className="label-micro">{i.l}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
