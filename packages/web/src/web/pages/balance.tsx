import { BedDouble, Coffee, Plus, Target, Trash2 } from "lucide-react";
import { useState } from "react";
import { Hearts } from "../components/hearts";
import {
  EmptyState,
  FieldLabel,
  Loader,
  Panel,
  PixelButton,
  ProgressBar,
  SectionTitle,
  StatBlock,
  TextInput,
} from "../components/ui/kit";
import {
  addDays,
  MONTH_LONG,
  monthKey,
  shortDate,
  todayKey,
} from "../lib/dates";
import {
  useCreateGoal,
  useDeleteGoal,
  useGoals,
  useToggleGoal,
} from "../queries/goals";
import { useSaveWellbeing, useWellbeing } from "../queries/wellbeing";
import { BlockCheck } from "../components/ui/kit";

const SLEEP_TARGET = 8;
const OFF_TARGET = 120;

function LogForm() {
  const today = todayKey();
  const wellbeing = useWellbeing();
  const save = useSaveWellbeing();
  const existing = (wellbeing.data ?? []).find((w) => w.date === today);

  const [date, setDate] = useState(today);
  const [sleep, setSleep] = useState(String(existing?.sleepHours ?? ""));
  const [study, setStudy] = useState(String(existing?.studyMinutes ?? ""));
  const [off, setOff] = useState(String(existing?.offMinutes ?? ""));
  const [note, setNote] = useState(existing?.note ?? "");

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate({
          date,
          sleepHours: Number(sleep) || 0,
          studyMinutes: Number(study) || 0,
          offMinutes: Number(off) || 0,
          note: note || null,
        });
      }}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <FieldLabel>Day</FieldLabel>
          <TextInput
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <FieldLabel>Sleep (hours)</FieldLabel>
          <TextInput
            type="number"
            step="0.5"
            min="0"
            max="24"
            value={sleep}
            onChange={(e) => setSleep(e.target.value)}
            placeholder="8"
          />
        </div>
        <div>
          <FieldLabel>Studied (minutes)</FieldLabel>
          <TextInput
            type="number"
            min="0"
            value={study}
            onChange={(e) => setStudy(e.target.value)}
            placeholder="90"
          />
        </div>
        <div>
          <FieldLabel>Time off (minutes)</FieldLabel>
          <TextInput
            type="number"
            min="0"
            value={off}
            onChange={(e) => setOff(e.target.value)}
            placeholder="60"
          />
        </div>
      </div>
      <div>
        <FieldLabel>Note</FieldLabel>
        <TextInput
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What you did with the time off"
        />
      </div>
      <PixelButton type="submit" disabled={save.isPending}>
        {save.isPending ? "Saving" : "Save day"}
      </PixelButton>
    </form>
  );
}

function Goals() {
  const goals = useGoals();
  const create = useCreateGoal();
  const toggle = useToggleGoal();
  const remove = useDeleteGoal();
  const [month, setMonth] = useState(monthKey());
  const [title, setTitle] = useState("");

  const list = (goals.data ?? []).filter((g) => g.month === month);
  const done = list.filter((g) => g.completed).length;
  const pct = list.length === 0 ? 0 : (done / list.length) * 100;
  const monthLabel = `${MONTH_LONG[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;

  return (
    <Panel>
      <SectionTitle
        icon={<Target size={13} strokeWidth={2.4} />}
        hint={`${done}/${list.length} reached`}
      >
        Monthly goals
      </SectionTitle>

      <div className="mb-3 flex items-center gap-2.5">
        <TextInput
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value || monthKey())}
          className="max-w-[170px]"
        />
        <span className="pixel text-[11px] text-ice">{Math.round(pct)}%</span>
      </div>
      <ProgressBar value={pct} height={12} color="var(--color-gold)" />

      <div className="mt-4 space-y-1.5">
        {goals.isLoading ? (
          <Loader />
        ) : list.length === 0 ? (
          <EmptyState>No goals set for {monthLabel}.</EmptyState>
        ) : (
          list.map((g) => (
            <div
              key={g.id}
              className="flex items-center gap-2.5 rounded-[2px] border border-edge/60 bg-panel2/60 px-2.5 py-2"
            >
              <BlockCheck
                checked={g.completed}
                size={17}
                color="#FFC663"
                onChange={() =>
                  toggle.mutate({ id: g.id, completed: !g.completed })
                }
              />
              <span
                className={`min-w-0 flex-1 text-[13px] ${g.completed ? "text-fgmuted line-through" : ""}`}
              >
                {g.title}
              </span>
              <button
                type="button"
                aria-label="Delete goal"
                onClick={() => remove.mutate({ id: g.id })}
                className="text-fgmuted/40 hover:text-redstone"
              >
                <Trash2 size={13} strokeWidth={2.2} />
              </button>
            </div>
          ))
        )}
      </div>

      <form
        className="mt-4 flex gap-2 border-t border-edge pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          const trimmed = title.trim();
          if (!trimmed) return;
          create.mutate({ month, title: trimmed }, { onSuccess: () => setTitle("") });
        }}
      >
        <TextInput
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`Goal for ${monthLabel}`}
        />
        <PixelButton type="submit" disabled={create.isPending}>
          <Plus size={12} strokeWidth={2.6} />
          Add
        </PixelButton>
      </form>
    </Panel>
  );
}

export default function BalancePage() {
  const wellbeing = useWellbeing();
  const today = todayKey();
  const rows = wellbeing.data ?? [];
  const todayRow = rows.find((w) => w.date === today);
  // Rolling calendar window: the last 7 days ending today, so the average
  // moves forward on its own instead of freezing on the 7 newest logged rows.
  const windowStart = addDays(today, -6);
  const last7 = rows.filter((w) => w.date >= windowStart && w.date <= today);
  const avgSleep =
    last7.length === 0
      ? 0
      : last7.reduce((sum, r) => sum + r.sleepHours, 0) / last7.length;
  const avgOff =
    last7.length === 0
      ? 0
      : last7.reduce((sum, r) => sum + r.offMinutes, 0) / last7.length;
  const avgStudy =
    last7.length === 0
      ? 0
      : last7.reduce((sum, r) => sum + r.studyMinutes, 0) / last7.length;

  return (
    <div className="rise space-y-5">
      <div>
        <div className="label-micro">Balance</div>
        <h1 className="pixel ice-glow mt-2 text-xl text-icebright sm:text-2xl">
          Sleep and time off
        </h1>
        <p className="mt-2 max-w-2xl text-[13px] text-fgmuted">
          Log sleep and downtime so studying does not eat the whole day. Target:{" "}
          {SLEEP_TARGET}h sleep and {OFF_TARGET} minutes off per day.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatBlock
          label="Sleep today"
          value={todayRow?.sleepHours ?? 0}
          suffix="h"
          tone={
            (todayRow?.sleepHours ?? 0) >= SLEEP_TARGET - 0.5 ? "emerald" : "red"
          }
          hint={`Target ${SLEEP_TARGET}h`}
        />
        <StatBlock
          label="Time off today"
          value={todayRow?.offMinutes ?? 0}
          suffix="min"
          tone={(todayRow?.offMinutes ?? 0) >= OFF_TARGET ? "emerald" : "gold"}
          hint={`Target ${OFF_TARGET} min`}
        />
        <StatBlock
          label="7 day sleep avg"
          value={avgSleep.toFixed(1)}
          suffix="h"
          hint={`${last7.length} of 7 days logged`}
        />
        <StatBlock
          label="7 day study avg"
          value={Math.round(avgStudy)}
          suffix="min"
          tone="gold"
          hint={`Time off avg ${Math.round(avgOff)} min`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-5">
          <Panel>
            <SectionTitle icon={<BedDouble size={13} strokeWidth={2.4} />}>
              Health row
            </SectionTitle>
            <div className="space-y-3">
              <div>
                <div className="label-micro mb-2">Sleep today</div>
                <Hearts hours={todayRow?.sleepHours ?? 0} target={SLEEP_TARGET} size={16} />
              </div>
              <div>
                <div className="label-micro mb-2">Time off today</div>
                <ProgressBar
                  value={((todayRow?.offMinutes ?? 0) / OFF_TARGET) * 100}
                  height={12}
                  color="var(--color-emerald2)"
                />
              </div>
              <div className="text-[12px] text-fgmuted">
                {(todayRow?.offMinutes ?? 0) >= OFF_TARGET
                  ? "Downtime handled. Go play."
                  : "Take the break before the day is over."}
              </div>
            </div>
          </Panel>

          <Panel>
            <SectionTitle icon={<Coffee size={13} strokeWidth={2.4} />}>
              Log a day
            </SectionTitle>
            <LogForm />
          </Panel>

          <Panel>
            <SectionTitle hint={`${rows.length} days logged`}>
              Recent days
            </SectionTitle>
            {wellbeing.isLoading ? (
              <Loader />
            ) : rows.length === 0 ? (
              <EmptyState>No days logged yet.</EmptyState>
            ) : (
              <div className="space-y-1.5">
                {rows.slice(0, 10).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 border-b border-edge/60 pb-1.5 last:border-0"
                  >
                    <span className="pixel w-14 shrink-0 text-[10px] text-fgmuted">
                      {shortDate(r.date)}
                    </span>
                    <Hearts hours={r.sleepHours} target={SLEEP_TARGET} size={10} />
                    <span className="pixel ml-auto shrink-0 text-[10px] text-fgmuted">
                      {r.sleepHours}h · {r.offMinutes}m off
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <Goals />
      </div>
    </div>
  );
}
