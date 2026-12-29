import {
  ArrowRight,
  Award,
  Flame,
  GraduationCap,
  ListChecks,
  Moon,
  Target,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Countdowns } from "../components/countdowns";
import { DailyLine } from "../components/daily-line";
import { Hearts } from "../components/hearts";
import { TaskForm } from "../components/task-form";
import { TaskRow } from "../components/task-row";
import {
  EmptyState,
  Loader,
  Panel,
  PixelButton,
  ProgressBar,
  SectionTitle,
  Tag,
} from "../components/ui/kit";
import {
  clockTime,
  daysBetween,
  greeting,
  longDate,
  monthKey,
  shortDate,
  todayKey,
} from "../lib/dates";
import {
  completionStreak,
  nextExams,
  overdueTasks,
  progress,
  tasksOn,
  tonightTasks,
  xpFor,
} from "../lib/study";
import { useExams } from "../queries/exams";
import { useGoals } from "../queries/goals";
import { useSubjects } from "../queries/subjects";
import { useTasks } from "../queries/tasks";
import { useWellbeing } from "../queries/wellbeing";

function Header() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  const today = todayKey();

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="label-micro pixel text-[13px] text-ice sm:text-[15px]">
          {clockTime(now)} · Study Base
        </div>
        <h1 className="pixel ice-glow mt-2 text-2xl leading-tight text-icebright sm:text-[34px]">
          {greeting(now)} Selim
        </h1>
        <p className="mt-2 text-[13px] text-fgmuted">{longDate(today)}</p>
      </div>
      <Link
        to="/resources"
        className="pixel flex items-center gap-2 rounded-[3px] border border-ice/40 bg-ice/12 px-3.5 py-2.5 text-[11px] text-icebright uppercase shadow-[inset_1px_1px_0_rgba(207,247,255,.2),inset_-1px_-1px_0_rgba(0,0,0,.5)] transition-colors hover:border-ice/70 hover:bg-ice/22"
      >
        Start work now
        <ArrowRight size={13} strokeWidth={2.6} />
      </Link>
    </div>
  );
}

export default function HomePage() {
  const tasks = useTasks();
  const subjects = useSubjects();
  const exams = useExams();
  const goals = useGoals();
  const wellbeing = useWellbeing();

  const today = todayKey();
  const all = tasks.data ?? [];
  const subjectMap = new Map((subjects.data ?? []).map((s) => [s.id, s]));

  const todayList = tasksOn(all, today);
  const todayProgress = progress(todayList);
  const tonight = tonightTasks(all, today);
  const overdue = overdueTasks(all, today);
  const streak = completionStreak(all, today);
  const xp = xpFor(all);
  const upcomingExams = nextExams(exams.data ?? [], today).slice(0, 3);
  const monthGoals = (goals.data ?? []).filter((g) => g.month === monthKey());
  const goalProgress =
    monthGoals.length === 0
      ? 0
      : (monthGoals.filter((g) => g.completed).length / monthGoals.length) * 100;
  const todaySleep = (wellbeing.data ?? []).find((w) => w.date === today);

  return (
    <div className="rise space-y-5">
      <Header />

      {/* Daily progress bar */}
      <Panel>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="label-micro">Today's progress</div>
            <div className="pixel mt-2 text-lg text-icebright sm:text-xl">
              {todayProgress.done}/{todayProgress.total} tasks for today
              completed
            </div>
          </div>
          <div className="pixel ice-glow text-3xl text-ice sm:text-[40px]">
            {Math.round(todayProgress.pct)}%
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar value={todayProgress.pct} height={22} shine />
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-[11.5px] text-fgmuted">
            <Flame size={13} strokeWidth={2.4} className="text-gold" />
            {streak} day streak
          </span>
          <span className="flex items-center gap-1.5 text-[11.5px] text-fgmuted">
            <Award size={13} strokeWidth={2.4} className="text-emerald2" />
            Level {xp.level} · {xp.xp} XP
          </span>
          {overdue.length > 0 ? (
            <Tag color="#FF6B6B">{overdue.length} overdue</Tag>
          ) : (
            <Tag color="#5CE6A8">Nothing overdue</Tag>
          )}
          {todayProgress.total > 0 && todayProgress.pct === 100 ? (
            <span className="pixel pop text-[10px] text-gold uppercase">
              Advancement made: day cleared
            </span>
          ) : null}
        </div>
      </Panel>

      {/* Base Report — the three-sentence N.E.X.U.S. line, hides itself if unavailable */}
      <DailyLine />

      <Countdowns />

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-5">
          {/* Tonight */}
          <Panel>
            <SectionTitle
              icon={<Moon size={13} strokeWidth={2.4} />}
              hint={`${tonight.length} left`}
            >
              What I need to finish tonight
            </SectionTitle>
            {tasks.isLoading ? (
              <Loader />
            ) : tonight.length === 0 ? (
              <EmptyState>
                Nothing left for tonight. Close the laptop and go mine
                something.
              </EmptyState>
            ) : (
              <div className="space-y-2">
                {tonight.slice(0, 7).map((t) => (
                  <TaskRow
                    key={t.id}
                    task={t}
                    subject={t.subjectId ? subjectMap.get(t.subjectId) : undefined}
                  />
                ))}
              </div>
            )}
          </Panel>

          {/* Today list + quick add */}
          <Panel>
            <SectionTitle
              icon={<ListChecks size={13} strokeWidth={2.4} />}
              hint="Daily task list"
            >
              Today
            </SectionTitle>
            {tasks.isLoading ? (
              <Loader />
            ) : todayList.length === 0 ? (
              <EmptyState>No tasks on today. Add one below.</EmptyState>
            ) : (
              <div className="space-y-2">
                {todayList.map((t) => (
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
              <TaskForm defaultDate={today} lockDate />
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          {/* Exams */}
          <Panel>
            <SectionTitle icon={<GraduationCap size={13} strokeWidth={2.4} />}>
              Exam countdown
            </SectionTitle>
            {exams.isLoading ? (
              <Loader />
            ) : upcomingExams.length === 0 ? (
              <EmptyState>
                No exams saved. Add exam dates in the Calendar.
              </EmptyState>
            ) : (
              <div className="space-y-2">
                {upcomingExams.map((e) => {
                  const days = daysBetween(today, e.date);
                  const subject = e.subjectId
                    ? subjectMap.get(e.subjectId)
                    : undefined;
                  return (
                    <div
                      key={e.id}
                      className="block-raised flex items-center gap-3 p-3"
                    >
                      <div
                        className="pixel grid h-11 w-11 shrink-0 place-items-center rounded-[2px] border text-sm"
                        style={{
                          color: days <= 3 ? "#FF6B6B" : "#FFC663",
                          borderColor:
                            days <= 3
                              ? "rgba(255,107,107,.4)"
                              : "rgba(255,198,99,.4)",
                          background:
                            days <= 3
                              ? "rgba(255,107,107,.12)"
                              : "rgba(255,198,99,.1)",
                        }}
                      >
                        {days}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] text-fg">
                          {e.title}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5">
                          {subject ? (
                            <Tag color={subject.color}>{subject.name}</Tag>
                          ) : null}
                          <span className="pixel text-[9px] text-fgmuted uppercase">
                            {shortDate(e.date)}
                            {e.time ? ` · ${e.time}` : ""}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {/* Monthly goals */}
          <Panel>
            <SectionTitle
              icon={<Target size={13} strokeWidth={2.4} />}
              hint={`${Math.round(goalProgress)}%`}
            >
              Monthly goals
            </SectionTitle>
            {goals.isLoading ? (
              <Loader />
            ) : monthGoals.length === 0 ? (
              <EmptyState>
                No goals for this month yet — set them in Balance.
              </EmptyState>
            ) : (
              <>
                <ProgressBar
                  value={goalProgress}
                  height={10}
                  color="var(--color-gold)"
                />
                <ul className="mt-3 space-y-1.5">
                  {monthGoals.slice(0, 5).map((g) => (
                    <li
                      key={g.id}
                      className="flex items-center gap-2 text-[12.5px]"
                    >
                      <span
                        className="block h-2 w-2 shrink-0"
                        style={{
                          background: g.completed ? "#5CE6A8" : "#2b3d49",
                        }}
                      />
                      <span
                        className={
                          g.completed ? "text-fgmuted line-through" : "text-fg"
                        }
                      >
                        {g.title}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <div className="mt-4">
              <Link to="/balance">
                <PixelButton variant="ghost" size="sm">
                  Open Balance
                </PixelButton>
              </Link>
            </div>
          </Panel>

          {/* Sleep */}
          <Panel>
            <SectionTitle icon={<Moon size={13} strokeWidth={2.4} />}>
              Health check
            </SectionTitle>
            <Hearts hours={todaySleep?.sleepHours ?? 0} />
            <div className="mt-3 text-[12px] text-fgmuted">
              {todaySleep
                ? `${todaySleep.sleepHours}h sleep · ${todaySleep.offMinutes} min off · ${todaySleep.studyMinutes} min studied`
                : "No sleep logged for today. Studying all day is not a strategy."}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
