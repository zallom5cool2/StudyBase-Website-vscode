import { CalendarDays, CalendarOff, GraduationCap, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { CalendarMonth } from "../components/calendar-month";
import { Countdowns } from "../components/countdowns";
import { TaskForm } from "../components/task-form";
import { TaskRow } from "../components/task-row";
import {
  EmptyState,
  FieldLabel,
  Loader,
  Panel,
  PixelButton,
  SectionTitle,
  SelectInput,
  StatBlock,
  Tag,
  TextInput,
} from "../components/ui/kit";
import { addDays, daysBetween, longDate, shortDate, todayKey } from "../lib/dates";
import {
  isWithinBreak,
  nextBreak,
  nextExams,
  schoolDaysBetween,
  schoolDaysLeftThisWeek,
  sortPinnedFirst,
} from "../lib/study";
import { useBreaks, useCreateBreak, useDeleteBreak } from "../queries/breaks";
import { useCreateExam, useDeleteExam, useExams } from "../queries/exams";
import { useSubjects } from "../queries/subjects";
import { useTasks } from "../queries/tasks";

function ExamForm({ date }: { date: string }) {
  const subjects = useSubjects();
  const create = useCreateExam();
  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [time, setTime] = useState("");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = title.trim();
        if (!trimmed) return;
        create.mutate(
          {
            title: trimmed,
            subjectId: subjectId ? Number(subjectId) : null,
            date,
            time: time || null,
          },
          { onSuccess: () => setTitle("") },
        );
      }}
    >
      <div>
        <FieldLabel>Exam on {shortDate(date)}</FieldLabel>
        <TextInput
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Biology mid-term"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel>Subject</FieldLabel>
          <SelectInput
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">None</option>
            {(subjects.data ?? []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
        </div>
        <div>
          <FieldLabel>Time</FieldLabel>
          <TextInput
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>
      </div>
      <PixelButton type="submit" size="sm" disabled={create.isPending}>
        <Plus size={12} strokeWidth={2.6} />
        Add exam
      </PixelButton>
    </form>
  );
}

function BreakForm({ start }: { start: string }) {
  const create = useCreateBreak();
  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(start);
  const [endDate, setEndDate] = useState(start);
  const [kind, setKind] = useState<"break" | "summer">("break");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) return;
        create.mutate(
          { name: trimmed, startDate, endDate, kind },
          { onSuccess: () => setName("") },
        );
      }}
    >
      <div>
        <FieldLabel>Break name</FieldLabel>
        <TextInput
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mid-year break"
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel>Starts</FieldLabel>
          <TextInput
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div>
          <FieldLabel>Ends</FieldLabel>
          <TextInput
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </div>
      <div>
        <FieldLabel>Type</FieldLabel>
        <SelectInput
          value={kind}
          onChange={(e) => setKind(e.target.value as "break" | "summer")}
        >
          <option value="break">Normal break</option>
          <option value="summer">Summer break</option>
        </SelectInput>
      </div>
      <PixelButton type="submit" size="sm" disabled={create.isPending}>
        <Plus size={12} strokeWidth={2.6} />
        Add break
      </PixelButton>
    </form>
  );
}

export default function CalendarPage() {
  const today = todayKey();
  const [cursor, setCursor] = useState(today);
  const [selected, setSelected] = useState(today);
  const [tab, setTab] = useState<"task" | "exam" | "break">("task");

  const tasks = useTasks();
  const exams = useExams();
  const breaks = useBreaks();
  const subjects = useSubjects();
  const deleteExam = useDeleteExam();
  const deleteBreak = useDeleteBreak();

  const all = tasks.data ?? [];
  const subjectMap = new Map((subjects.data ?? []).map((s) => [s.id, s]));
  const dayTasks = sortPinnedFirst(all.filter((t) => t.dueDate === selected));
  const dayExams = (exams.data ?? []).filter((e) => e.date === selected);
  const dayBreak = isWithinBreak(breaks.data ?? [], selected);
  const upcomingExams = nextExams(exams.data ?? [], today);

  const allBreaks = breaks.data ?? [];
  const nextOff = nextBreak(allBreaks, "break", today);
  const summer = nextBreak(allBreaks, "summer", today);
  const weekLeft = schoolDaysLeftThisWeek(allBreaks, today);
  const toBreak = nextOff
    ? schoolDaysBetween(today, addDays(nextOff.startDate, -1), allBreaks)
    : undefined;
  const toSummer = summer
    ? schoolDaysBetween(today, addDays(summer.startDate, -1), allBreaks)
    : undefined;

  return (
    <div className="rise space-y-5">
      <div>
        <div className="label-micro">Calendar</div>
        <h1 className="pixel ice-glow mt-2 text-xl text-icebright sm:text-2xl">
          Term map
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] text-fgmuted">
          Add tasks, exam dates and breaks here. Passed days get crossed off, and
          the countdowns update on their own.
        </p>
      </div>

      <Countdowns />

      <Panel>
        <SectionTitle
          icon={<GraduationCap size={13} strokeWidth={2.4} />}
          hint="School week runs Sunday to Thursday"
        >
          Days left for school
        </SectionTitle>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatBlock
            label="School days this week"
            value={weekLeft}
            suffix="days"
          />
          <StatBlock
            label="School days till next break"
            value={toBreak ?? "—"}
            suffix={toBreak === undefined ? undefined : "days"}
            tone="emerald"
            hint={nextOff ? `Break: ${nextOff.name}` : "Add a break below"}
          />
          <StatBlock
            label="School days till summer"
            value={toSummer ?? "—"}
            suffix={toSummer === undefined ? undefined : "days"}
            tone="gold"
            hint={summer ? `Summer: ${summer.name}` : "Add summer break below"}
          />
          <StatBlock
            label="Exams ahead"
            value={upcomingExams.length}
            suffix={upcomingExams.length === 1 ? "exam" : "exams"}
            tone="red"
            hint={
              upcomingExams[0]
                ? `Next: ${shortDate(upcomingExams[0].date)}`
                : "Nothing scheduled"
            }
          />
        </div>
      </Panel>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <Panel>
          <SectionTitle icon={<CalendarDays size={13} strokeWidth={2.4} />}>
            Month
          </SectionTitle>
          {tasks.isLoading || breaks.isLoading ? (
            <Loader />
          ) : (
            <CalendarMonth
              cursor={cursor}
              onCursorChange={setCursor}
              selected={selected}
              onSelect={setSelected}
              tasks={all}
              exams={exams.data ?? []}
              breaks={breaks.data ?? []}
              subjects={subjects.data ?? []}
            />
          )}
        </Panel>

        <div className="space-y-5">
          <Panel>
            <SectionTitle
              hint={
                selected === today ? "Today" : `${daysBetween(today, selected)} days from now`
              }
            >
              {longDate(selected)}
            </SectionTitle>

            {dayBreak ? (
              <div className="mb-3">
                <Tag color="#5CE6A8">{dayBreak.name}</Tag>
              </div>
            ) : null}

            {dayExams.length > 0 ? (
              <div className="mb-3 space-y-2">
                {dayExams.map((e) => (
                  <div
                    key={e.id}
                    className="block-raised flex items-center gap-2 p-2.5"
                  >
                    <GraduationCap size={14} className="text-gold" />
                    <span className="flex-1 truncate text-[13px]">{e.title}</span>
                    {e.time ? (
                      <span className="pixel text-[9px] text-fgmuted">
                        {e.time}
                      </span>
                    ) : null}
                    <button
                      type="button"
                      aria-label="Delete exam"
                      onClick={() => deleteExam.mutate({ id: e.id })}
                      className="text-fgmuted/40 hover:text-redstone"
                    >
                      <Trash2 size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                ))}
              </div>
            ) : null}

            {dayTasks.length === 0 ? (
              <EmptyState>Nothing on this day yet.</EmptyState>
            ) : (
              <div className="space-y-2">
                {dayTasks.map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    showDate={false}
                    subject={t.subjectId ? subjectMap.get(t.subjectId) : undefined}
                  />
                ))}
              </div>
            )}

            <div className="mt-4 border-t border-edge pt-4">
              <div className="mb-3 flex gap-1.5">
                {(
                  [
                    ["task", "Task"],
                    ["exam", "Exam"],
                    ["break", "Break"],
                  ] as const
                ).map(([value, label]) => (
                  <PixelButton
                    key={value}
                    size="sm"
                    variant={tab === value ? "ice" : "ghost"}
                    onClick={() => setTab(value)}
                  >
                    {label}
                  </PixelButton>
                ))}
              </div>
              {tab === "task" ? (
                <TaskForm defaultDate={selected} lockDate />
              ) : tab === "exam" ? (
                <ExamForm date={selected} />
              ) : (
                <BreakForm start={selected} />
              )}
            </div>
          </Panel>

          <Panel>
            <SectionTitle icon={<GraduationCap size={13} strokeWidth={2.4} />}>
              Upcoming exams
            </SectionTitle>
            {upcomingExams.length === 0 ? (
              <EmptyState>No exams saved yet.</EmptyState>
            ) : (
              <div className="space-y-1.5">
                {upcomingExams.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center gap-2.5 border-b border-edge/60 pb-1.5 last:border-0"
                  >
                    <span className="pixel w-10 shrink-0 text-[11px] text-gold">
                      {daysBetween(today, e.date)}d
                    </span>
                    <span className="min-w-0 flex-1 truncate text-[12.5px]">
                      {e.title}
                    </span>
                    <span className="pixel shrink-0 text-[9px] text-fgmuted">
                      {shortDate(e.date)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel>
            <SectionTitle icon={<CalendarOff size={13} strokeWidth={2.4} />}>
              Breaks and days off
            </SectionTitle>
            {(breaks.data ?? []).length === 0 ? (
              <EmptyState>
                Add your breaks so the countdowns can work.
              </EmptyState>
            ) : (
              <div className="space-y-1.5">
                {(breaks.data ?? []).map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center gap-2.5 border-b border-edge/60 pb-1.5 last:border-0"
                  >
                    <Tag color={b.kind === "summer" ? "#FFC663" : "#5CE6A8"}>
                      {b.kind === "summer" ? "Summer" : "Break"}
                    </Tag>
                    <span className="min-w-0 flex-1 truncate text-[12.5px]">
                      {b.name}
                    </span>
                    <span className="pixel shrink-0 text-[9px] text-fgmuted">
                      {shortDate(b.startDate)} - {shortDate(b.endDate)}
                    </span>
                    <button
                      type="button"
                      aria-label="Delete break"
                      onClick={() => deleteBreak.mutate({ id: b.id })}
                      className="text-fgmuted/40 hover:text-redstone"
                    >
                      <Trash2 size={13} strokeWidth={2.2} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
