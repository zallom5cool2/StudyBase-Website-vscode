import { CalendarOff, Sun, Waves } from "lucide-react";
import type * as React from "react";
import { daysToWeekend, shortDate, todayKey } from "../lib/dates";
import { breakCountdown, nextBreak } from "../lib/study";
import { useBreaks } from "../queries/breaks";
import { Loader } from "./ui/kit";

function CountRow({
  index,
  icon,
  label,
  value,
  unit,
  hint,
  color,
}: {
  index: number;
  icon: React.ReactNode;
  label: string;
  value: string;
  unit?: string;
  hint: string;
  color: string;
}) {
  return (
    <div className="block-raised flex items-center gap-3 p-3">
      <span
        className="pixel grid h-8 w-8 shrink-0 place-items-center rounded-[2px] border text-[11px]"
        style={{
          color,
          borderColor: `color-mix(in srgb, ${color} 40%, transparent)`,
          background: `color-mix(in srgb, ${color} 12%, transparent)`,
        }}
      >
        {index}
      </span>
      <div className="min-w-0 flex-1">
        <div className="label-micro flex items-center gap-1.5">
          <span style={{ color }}>{icon}</span>
          {label}
        </div>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span
            className="pixel ice-glow text-xl leading-none sm:text-2xl"
            style={{ color }}
          >
            {value}
          </span>
          {unit ? (
            <span className="pixel text-[10px] text-fgmuted uppercase">{unit}</span>
          ) : null}
        </div>
        <div className="mt-1 truncate text-[11px] text-fgmuted">{hint}</div>
      </div>
    </div>
  );
}

export function Countdowns() {
  const breaks = useBreaks();
  const today = todayKey();

  if (breaks.isLoading) return <Loader label="Reading calendar" />;

  const all = breaks.data ?? [];
  const weekend = daysToWeekend(today);
  const nb = nextBreak(all, "break", today);
  const nbCount = breakCountdown(nb, today);
  const summer = nextBreak(all, "summer", today);
  const summerCount = breakCountdown(summer, today);

  return (
    <div className="grid gap-2.5 sm:grid-cols-3">
      <CountRow
        index={1}
        icon={<Waves size={11} strokeWidth={2.4} />}
        label="Until weekend"
        value={weekend === 0 ? "NOW" : String(weekend)}
        unit={weekend === 0 ? undefined : weekend === 1 ? "day" : "days"}
        hint={
          weekend === 0
            ? "It is the weekend — go play"
            : "Egypt weekend: Friday + Saturday"
        }
        color="#8CE8FF"
      />
      <CountRow
        index={2}
        icon={<CalendarOff size={11} strokeWidth={2.4} />}
        label="Until next break"
        value={
          nbCount ? (nbCount.running ? "NOW" : String(nbCount.days)) : "—"
        }
        unit={
          nbCount && !nbCount.running
            ? nbCount.days === 1
              ? "day"
              : "days"
            : undefined
        }
        hint={
          nb
            ? nbCount?.running
              ? `${nb.name} · ends ${shortDate(nb.endDate)}`
              : `${nb.name} · starts ${shortDate(nb.startDate)}`
            : "Add a break in Calendar"
        }
        color="#5CE6A8"
      />
      <CountRow
        index={3}
        icon={<Sun size={11} strokeWidth={2.4} />}
        label="Until summer break"
        value={
          summerCount
            ? summerCount.running
              ? "NOW"
              : String(summerCount.days)
            : "—"
        }
        unit={
          summerCount && !summerCount.running
            ? summerCount.days === 1
              ? "day"
              : "days"
            : undefined
        }
        hint={
          summer
            ? summerCount?.running
              ? `${summer.name} · ends ${shortDate(summer.endDate)}`
              : `${summer.name} · starts ${shortDate(summer.startDate)}`
            : "Add summer break in Calendar"
        }
        color="#FFC663"
      />
    </div>
  );
}
