import { BookOpen, FolderKanban, Plus, Trash2, TrendingUp } from "lucide-react";
import { useState } from "react";
import { daysBetween, shortDate, todayKey, weekKeys } from "../lib/dates";
import {
  KIND_COLOR,
  KIND_LABEL,
  LEVEL_COLOR,
  LEVEL_LABEL,
  SUBJECT_PALETTE,
  nextExams,
  progress,
  sortPinnedFirst,
  tasksOn,
} from "../lib/study";
import { TaskForm } from "../components/task-form";
import { TaskRow } from "../components/task-row";
import {
  EmptyState,
  FieldLabel,
  Loader,
  Panel,
  PixelButton,
  ProgressBar,
  SectionTitle,
  StatBlock,
  Tag,
  TextInput,
} from "../components/ui/kit";
import { cn } from "@/lib/utils";
import { useExams } from "../queries/exams";
import {
  useCreateSubject,
  useDeleteSubject,
  useSubjects,
  useUpdateSubject,
} from "../queries/subjects";
import { useTasks } from "../queries/tasks";

const LEVELS = ["perfect", "high", "mid", "low"] as const;

/** Tap-to-cycle score level chip: unset -> Perfect -> High -> Mid -> Low -> unset. */
function LevelChip({ id, level }: { id: number; level: string | null }) {
  const update = useUpdateSubject();
  const color = level ? LEVEL_COLOR[level] : undefined;
  const index = level ? LEVELS.indexOf(level as (typeof LEVELS)[number]) : -1;
  const next = index === LEVELS.length - 1 ? null : LEVELS[index + 1];

  return (
    <button
      type="button"
      title={level ? `Score level: ${LEVEL_LABEL[level]}` : "Set score level"}
      aria-label={
        level ? `Score level ${LEVEL_LABEL[level]}, tap to change` : "Set score level"
      }
      onClick={() => update.mutate({ id, level: next })}
      className={cn(
        "pixel shrink-0 rounded-[2px] border px-1.5 py-0.5 text-[9px] uppercase transition-colors",
        !level && "border-edge text-fgmuted/60 hover:text-icebright",
      )}
      style={
        color
          ? { color, borderColor: `${color}66`, background: `${color}1a` }
          : undefined
      }
    >
      {level ? LEVEL_LABEL[level] : "Set level"}
    </button>
  );
}

function SubjectManager() {
  const subjects = useSubjects();
  const create = useCreateSubject();
  const remove = useDeleteSubject();
  const [name, setName] = useState("");
  const [color, setColor] = useState(SUBJECT_PALETTE[0]);

  return (
    <Panel>
      <SectionTitle
        icon={<FolderKanban size={13} strokeWidth={2.4} />}
        hint={`${(subjects.data ?? []).length} subjects`}
      >
        Subjects
      </SectionTitle>

      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = name.trim();
          if (!trimmed) return;
          create.mutate(
            {
              name: trimmed,
              color,
              orderIndex: (subjects.data ?? []).length,
            },
            { onSuccess: () => setName("") },
          );
        }}
      >
        <div>
          <FieldLabel>New subject</FieldLabel>
          <TextInput
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Chemistry"
          />
        </div>
        <div>
          <FieldLabel>Colour</FieldLabel>
          <div className="flex flex-wrap gap-2">
            {SUBJECT_PALETTE.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Use colour ${c}`}
                onClick={() => setColor(c)}
                className="h-6 w-6 rounded-[2px] border transition-transform active:scale-95"
                style={{
                  background: c,
                  borderColor: color === c ? "#CFF7FF" : "transparent",
                  boxShadow: color === c ? `0 0 12px -2px ${c}` : "none",
                }}
              />
            ))}
          </div>
        </div>
        <PixelButton type="submit" size="sm" disabled={create.isPending}>
          <Plus size={12} strokeWidth={2.6} />
          Add subject
        </PixelButton>
      </form>

      <div className="mt-4 space-y-1.5 border-t border-edge pt-4">
        {(subjects.data ?? []).map((s) => (
          <div
            key={s.id}
            className="flex items-center gap-2.5 rounded-[2px] px-1 py-1.5"
          >
            <span
              className="block h-3 w-3 shrink-0"
              style={{ background: s.color, boxShadow: `0 0 8px -1px ${s.color}` }}
            />
            <span className="flex-1 truncate text-[13px]">{s.name}</span>
            <LevelChip id={s.id} level={s.level} />
            <button
              type="button"
              aria-label={`Delete ${s.name}`}
              onClick={() => remove.mutate({ id: s.id })}
              className="text-fgmuted/40 transition-colors hover:text-redstone"
            >
              <Trash2 size={13} strokeWidth={2.2} />
            </button>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export default function DashboardPage() {
  const tasks = useTasks();
  const subjects = useSubjects();
  const exams = useExams();
  const today = todayKey();
  const all = tasks.data ?? [];
  const [openSubject, setOpenSubject] = useState<number | null>(null);

  const week = weekKeys(today);
  const weekTasks = sortPinnedFirst(all.filter((t) => week.includes(t.dueDate)));
  const weekProgress = progress(weekTasks);
  const todayProgress = progress(tasksOn(all, today));
  const allProgress = progress(all);
  // Every kind of task, open ones first, then completed at the bottom.
  const trackedTasks = [...all].sort(
    (a, b) =>
      Number(a.completed) - Number(b.completed) ||
      Number(b.pinned) - Number(a.pinned) ||
      a.dueDate.localeCompare(b.dueDate),
  );
  const openCount = trackedTasks.filter((t) => !t.completed).length;
  const subjectMap = new Map((subjects.data ?? []).map((s) => [s.id, s]));

  return (
    <div className="rise space-y-5">
      <div>
        <div className="label-micro">Dashboard</div>
        <h1 className="pixel ice-glow mt-2 text-xl text-icebright sm:text-2xl">
          Subject control panel
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] text-fgmuted">
          Every subject with its tasks for today, plus open tasks and overall
          progress. Tasks added anywhere show up here automatically.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatBlock
          label="Today"
          value={`${todayProgress.done}/${todayProgress.total}`}
          hint={`${Math.round(todayProgress.pct)}% of today done`}
        />
        <StatBlock
          label="This week"
          value={`${weekProgress.done}/${weekProgress.total}`}
          tone="emerald"
          hint={`${Math.round(weekProgress.pct)}% of the week done`}
        />
        <StatBlock
          label="Open tasks"
          value={openCount}
          tone="gold"
          hint="Every type, across all subjects"
        />
        <StatBlock
          label="All time"
          value={`${allProgress.done}/${allProgress.total}`}
          hint="Tasks completed since day one"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <Panel>
            <SectionTitle
              icon={<BookOpen size={13} strokeWidth={2.4} />}
              hint="Tap a subject to add or see its tasks"
            >
              Subjects today
            </SectionTitle>

            {subjects.isLoading || tasks.isLoading ? (
              <Loader />
            ) : (subjects.data ?? []).length === 0 ? (
              <EmptyState>
                No subjects yet. Add your first subject in the panel on the
                right.
              </EmptyState>
            ) : (
              <div className="space-y-2.5">
                {(subjects.data ?? []).map((s) => {
                  const subjectTasks = sortPinnedFirst(
                    all.filter((t) => t.subjectId === s.id),
                  );
                  const todays = subjectTasks.filter((t) => t.dueDate === today);
                  const open = subjectTasks.filter((t) => !t.completed);
                  const stats = progress(subjectTasks);
                  const nextExam = nextExams(exams.data ?? [], today).find(
                    (e) => e.subjectId === s.id,
                  );
                  const isOpen = openSubject === s.id;

                  return (
                    <div key={s.id} className="block-raised overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setOpenSubject(isOpen ? null : s.id)}
                        className="w-full p-3 text-left transition-colors hover:bg-panel3/60"
                        style={{ borderLeft: `3px solid ${s.color}` }}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="pixel text-[12px] text-icebright uppercase">
                              {s.name}
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-2">
                              <Tag color={s.color}>
                                {todays.length} today
                              </Tag>
                              <Tag color="#7E97A5">{open.length} open</Tag>
                              {nextExam ? (
                                <Tag color="#FFC663">
                                  Exam in {daysBetween(today, nextExam.date)}d
                                </Tag>
                              ) : null}
                            </div>
                          </div>
                          <div className="w-24 shrink-0 sm:w-32">
                            <div className="pixel mb-1 text-right text-[10px] text-fgmuted">
                              {Math.round(stats.pct)}%
                            </div>
                            <ProgressBar
                              value={stats.pct}
                              height={8}
                              color={s.color}
                              notches={false}
                            />
                          </div>
                        </div>
                      </button>

                      {isOpen ? (
                        <div className="space-y-2 border-t border-edge p-3">
                          {todays.length === 0 ? (
                            <EmptyState>
                              Nothing due today for {s.name}.
                            </EmptyState>
                          ) : (
                            todays.map((t) => (
                              <TaskRow
                                key={t.id}
                                task={t}
                                subject={s}
                                showSubject={false}
                                showDate={false}
                              />
                            ))
                          )}
                          {open.filter((t) => t.dueDate !== today).length > 0 ? (
                            <div className="pt-2">
                              <div className="label-micro mb-2">
                                Coming up in {s.name}
                              </div>
                              <div className="space-y-2">
                                {open
                                  .filter((t) => t.dueDate !== today)
                                  .slice(0, 4)
                                  .map((t) => (
                                    <TaskRow
                                      key={t.id}
                                      task={t}
                                      subject={s}
                                      showSubject={false}
                                    />
                                  ))}
                              </div>
                            </div>
                          ) : null}
                          <div className="border-t border-edge pt-3">
                            <TaskForm defaultSubjectId={s.id} />
                          </div>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          <Panel>
            <SectionTitle
              icon={<TrendingUp size={13} strokeWidth={2.4} />}
              hint={`${openCount} open`}
            >
              Open tasks
            </SectionTitle>
            {trackedTasks.length === 0 ? (
              <EmptyState>
                No tasks yet. Add homework, an assignment, a project or revision
                from any subject.
              </EmptyState>
            ) : (
              <div className="space-y-2">
                {trackedTasks.map((a) => {
                  const days = daysBetween(today, a.dueDate);
                  const status = a.completed
                    ? { label: "Done", color: "#5CE6A8" }
                    : days < 0
                      ? { label: "Overdue", color: "#FF6B6B" }
                      : days === 0
                        ? { label: "Due today", color: "#FFC663" }
                        : { label: `${days} days`, color: "#8CE8FF" };
                  return (
                    <div
                      key={a.id}
                      className="flex items-center gap-3 border-b border-edge/60 pb-2 last:border-0"
                    >
                      <span
                        className="pixel w-20 shrink-0 text-[10px] uppercase"
                        style={{ color: status.color }}
                      >
                        {status.label}
                      </span>
                      <span
                        className={`min-w-0 flex-1 truncate text-[13px] ${a.completed ? "text-fgmuted line-through" : ""}`}
                      >
                        {a.title}
                      </span>
                      <span
                        className="pixel shrink-0 text-[10px] uppercase"
                        style={{ color: KIND_COLOR[a.kind] ?? "#8CE8FF" }}
                      >
                        {KIND_LABEL[a.kind] ?? a.kind}
                      </span>
                      <span className="pixel hidden shrink-0 text-[10px] text-fgmuted sm:block">
                        {a.subjectId
                          ? (subjectMap.get(a.subjectId)?.name ?? "—")
                          : "—"}
                      </span>
                      <span className="pixel shrink-0 text-[10px] text-fgmuted">
                        {shortDate(a.dueDate)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <SubjectManager />

          <Panel>
            <SectionTitle icon={<TrendingUp size={13} strokeWidth={2.4} />}>
              Progress tracker
            </SectionTitle>
            <div className="space-y-4">
              {[
                { label: "Today", stats: todayProgress, color: "var(--color-ice)" },
                {
                  label: "This week",
                  stats: weekProgress,
                  color: "var(--color-emerald2)",
                },
                {
                  label: "All time",
                  stats: allProgress,
                  color: "var(--color-gold)",
                },
              ].map((row) => (
                <div key={row.label}>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="label-micro">{row.label}</span>
                    <span className="pixel text-[10px] text-fgmuted">
                      {row.stats.done}/{row.stats.total}
                    </span>
                  </div>
                  <ProgressBar
                    value={row.stats.pct}
                    height={12}
                    color={row.color}
                  />
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-edge pt-4">
              <div className="label-micro mb-2.5">By type</div>
              <div className="space-y-2">
                {Object.keys(KIND_LABEL).map((k) => {
                  const list = all.filter((t) => t.kind === k);
                  const stats = progress(list);
                  return (
                    <div key={k} className="flex items-center gap-2.5">
                      <span className="pixel w-20 shrink-0 text-[9px] text-fgmuted uppercase">
                        {KIND_LABEL[k]}
                      </span>
                      <div className="flex-1">
                        <ProgressBar
                          value={stats.pct}
                          height={7}
                          color={KIND_COLOR[k]}
                          notches={false}
                        />
                      </div>
                      <span className="pixel w-12 shrink-0 text-right text-[9px] text-fgmuted">
                        {stats.done}/{stats.total}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
