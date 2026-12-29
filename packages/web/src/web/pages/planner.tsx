import { ChevronLeft, ChevronRight, ClipboardList, ListTodo } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { TaskForm } from "../components/task-form";
import { TaskRow } from "../components/task-row";
import {
  EmptyState,
  Loader,
  Panel,
  PixelButton,
  ProgressBar,
  SectionTitle,
  SectionTitle as Title,
} from "../components/ui/kit";
import {
  WEEKDAY_SHORT,
  addDays,
  fromKey,
  isWeekend,
  longDate,
  shortDate,
  todayKey,
  weekKeys,
} from "../lib/dates";
import { progress, sortPinnedFirst } from "../lib/study";
import { useSubjects } from "../queries/subjects";
import { useTasks } from "../queries/tasks";

export default function PlannerPage() {
  const today = todayKey();
  const [anchor, setAnchor] = useState(today);
  const [selected, setSelected] = useState(today);
  const tasks = useTasks();
  const subjects = useSubjects();

  const all = tasks.data ?? [];
  const subjectMap = new Map((subjects.data ?? []).map((s) => [s.id, s]));
  const days = weekKeys(anchor);
  const weekTasks = sortPinnedFirst(all.filter((t) => days.includes(t.dueDate)));
  const weekProgress = progress(weekTasks);
  const dayTasks = sortPinnedFirst(all.filter((t) => t.dueDate === selected));
  const dayProgress = progress(dayTasks);

  return (
    <div className="rise space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="label-micro">Planner</div>
          <h1 className="pixel ice-glow mt-2 text-xl text-icebright sm:text-2xl">
            Weekly homework planner
          </h1>
          <p className="mt-2 text-[13px] text-fgmuted">
            {shortDate(days[0])} - {shortDate(days[6])} · school week runs Sunday
            to Thursday
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <PixelButton
            variant="ghost"
            size="sm"
            aria-label="Previous week"
            onClick={() => setAnchor(addDays(anchor, -7))}
          >
            <ChevronLeft size={13} strokeWidth={2.6} />
          </PixelButton>
          <PixelButton
            variant="ghost"
            size="sm"
            onClick={() => {
              setAnchor(today);
              setSelected(today);
            }}
          >
            This week
          </PixelButton>
          <PixelButton
            variant="ghost"
            size="sm"
            aria-label="Next week"
            onClick={() => setAnchor(addDays(anchor, 7))}
          >
            <ChevronRight size={13} strokeWidth={2.6} />
          </PixelButton>
        </div>
      </div>

      <Panel>
        <SectionTitle
          icon={<ClipboardList size={13} strokeWidth={2.4} />}
          hint={`${weekProgress.done}/${weekProgress.total} done this week`}
        >
          Week board
        </SectionTitle>
        <ProgressBar value={weekProgress.pct} height={12} />

        {tasks.isLoading ? (
          <Loader />
        ) : (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-7">
            {days.map((key) => {
              const list = sortPinnedFirst(all.filter((t) => t.dueDate === key));
              const stats = progress(list);
              const isToday = key === today;
              const weekend = isWeekend(key);
              return (
                <div
                  key={key}
                  className={cn(
                    "block-raised flex flex-col p-2.5",
                    isToday && "border-ice/55 bg-ice/10",
                    weekend && !isToday && "opacity-80",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelected(key)}
                    className="text-left"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "pixel text-[10px] uppercase",
                          isToday
                            ? "text-ice"
                            : weekend
                              ? "text-ice/50"
                              : "text-fgmuted",
                        )}
                      >
                        {WEEKDAY_SHORT[fromKey(key).getDay()]}
                      </span>
                      <span className="pixel text-[10px] text-fgmuted">
                        {fromKey(key).getDate()}
                      </span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar
                        value={stats.pct}
                        height={5}
                        notches={false}
                        color={weekend ? "var(--color-emerald2)" : "var(--color-ice)"}
                      />
                    </div>
                  </button>

                  <div className="mt-2.5 flex-1 space-y-1.5">
                    {list.length === 0 ? (
                      <div className="pixel py-2 text-center text-[9px] text-fgmuted/60 uppercase">
                        {weekend ? "Off" : "Empty"}
                      </div>
                    ) : (
                      list.map((t) => (
                        <button
                          type="button"
                          key={t.id}
                          onClick={() => setSelected(key)}
                          className="w-full rounded-[2px] border border-edge/70 bg-panel/70 px-2 py-1.5 text-left transition-colors hover:border-ice/40"
                          style={{
                            borderLeft: `3px solid ${
                              t.completed
                                ? "#22323d"
                                : t.subjectId
                                  ? (subjectMap.get(t.subjectId)?.color ?? "#8CE8FF")
                                  : "#8CE8FF"
                            }`,
                          }}
                        >
                          <span
                            className={cn(
                              "line-clamp-2 text-[11px] leading-tight",
                              t.completed && "text-fgmuted line-through",
                            )}
                          >
                            {t.title}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Panel>
          <Title
            icon={<ListTodo size={13} strokeWidth={2.4} />}
            hint={`${dayProgress.done}/${dayProgress.total} done`}
          >
            {selected === today ? "Today's task list" : longDate(selected)}
          </Title>
          <ProgressBar value={dayProgress.pct} height={12} />
          <div className="mt-4 space-y-2">
            {dayTasks.length === 0 ? (
              <EmptyState>Nothing planned for this day.</EmptyState>
            ) : (
              dayTasks.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  showDate={false}
                  subject={t.subjectId ? subjectMap.get(t.subjectId) : undefined}
                />
              ))
            )}
          </div>
        </Panel>

        <Panel>
          <Title hint={shortDate(selected)}>Add to this day</Title>
          <TaskForm defaultDate={selected} lockDate />
        </Panel>
      </div>
    </div>
  );
}
