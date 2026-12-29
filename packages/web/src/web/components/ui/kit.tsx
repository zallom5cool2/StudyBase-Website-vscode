import type * as React from "react";
import { cn } from "@/lib/utils";

/* ---------------------------------- panels --------------------------------- */

export function Panel({
  className,
  children,
  ...props
}: React.ComponentProps<"section">) {
  return (
    <section className={cn("block-panel p-4 sm:p-5", className)} {...props}>
      {children}
    </section>
  );
}

export function SectionTitle({
  children,
  hint,
  icon,
  className,
}: {
  children: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mb-4 flex items-end justify-between gap-3 border-b border-edge pb-2",
        className,
      )}
    >
      <h2 className="pixel flex items-center gap-2 text-[13px] tracking-wide text-icebright uppercase sm:text-sm">
        {icon ? <span className="text-ice">{icon}</span> : null}
        {children}
      </h2>
      {hint ? (
        <span className="label-micro hidden shrink-0 text-right normal-case sm:block">
          {hint}
        </span>
      ) : null}
    </div>
  );
}

/* ---------------------------------- buttons -------------------------------- */

type BtnProps = React.ComponentProps<"button"> & {
  variant?: "ice" | "ghost" | "danger" | "quiet";
  size?: "sm" | "md";
};

export function PixelButton({
  className,
  variant = "ice",
  size = "md",
  children,
  ...props
}: BtnProps) {
  const base =
    "pixel relative inline-flex items-center justify-center gap-2 rounded-[3px] uppercase transition-all duration-150 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-45 select-none";
  const sizes = {
    sm: "px-2.5 py-1.5 text-[10px]",
    md: "px-3.5 py-2 text-[11px]",
  };
  const variants = {
    ice: "bg-ice/15 text-icebright border border-ice/45 shadow-[inset_1px_1px_0_rgba(207,247,255,.22),inset_-1px_-1px_0_rgba(0,0,0,.5)] hover:bg-ice/25 hover:border-ice/70",
    ghost:
      "bg-panel2 text-fgmuted border border-edge shadow-[inset_1px_1px_0_rgba(207,247,255,.06),inset_-1px_-1px_0_rgba(0,0,0,.5)] hover:text-icebright hover:border-ice/40",
    danger:
      "bg-redstone/12 text-redstone border border-redstone/40 hover:bg-redstone/22",
    quiet: "text-fgmuted hover:text-icebright",
  };
  return (
    <button
      type="button"
      className={cn(base, sizes[size], variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

/* ----------------------------------- bars ---------------------------------- */

export function ProgressBar({
  value,
  height = 14,
  color = "var(--color-ice)",
  notches = true,
  shine = false,
  className,
}: {
  value: number;
  height?: number;
  color?: string;
  notches?: boolean;
  shine?: boolean;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className={cn("block-inset relative overflow-hidden", className)}
      style={{ height }}
    >
      <div
        className={cn(
          "relative h-full overflow-hidden transition-[width] duration-700 ease-out",
          shine && pct > 6 ? "bar-shine" : "",
        )}
        style={{
          width: `${pct}%`,
          background: `linear-gradient(180deg, color-mix(in srgb, ${color} 92%, white) 0%, ${color} 45%, color-mix(in srgb, ${color} 72%, black) 100%)`,
          boxShadow: `0 0 16px -2px ${color}`,
        }}
      />
      {notches ? (
        <div
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, transparent 0 9px, rgba(0,0,0,.55) 9px 10px)",
          }}
        />
      ) : null}
    </div>
  );
}

/* ---------------------------------- inputs --------------------------------- */

const fieldBase =
  "w-full block-inset px-2.5 py-2 text-[13px] text-fg placeholder:text-fgmuted/60 outline-none focus:border-ice/50 focus:shadow-[0_0_0_1px_rgba(140,232,255,.35)] transition";

export function TextInput({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldBase, className)} {...props} />;
}

export function TextArea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(fieldBase, "resize-y leading-relaxed", className)}
      {...props}
    />
  );
}

export function SelectInput({
  className,
  children,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        fieldBase,
        "cursor-pointer appearance-none truncate bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%228%22 height=%225%22 viewBox=%220 0 8 5%22><path d=%22M0 0h8L4 5z%22 fill=%22%236C7A87%22/></svg>')] bg-[length:8px_5px] bg-[position:right_8px_center] bg-no-repeat pr-5",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
}

export function FieldLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("label-micro mb-1.5", className)}>{children}</div>;
}

/* --------------------------------- checkbox -------------------------------- */

export function BlockCheck({
  checked,
  onChange,
  color = "var(--color-ice)",
  size = 20,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  color?: string;
  size?: number;
  label?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label ?? (checked ? "Mark as not done" : "Mark as done")}
      aria-pressed={checked}
      onClick={onChange}
      className="group grid shrink-0 place-items-center rounded-[2px] border transition-all duration-150 active:scale-95"
      style={{
        width: size,
        height: size,
        borderColor: checked ? color : "rgba(140,232,255,.28)",
        background: checked
          ? `color-mix(in srgb, ${color} 26%, transparent)`
          : "#080e14",
        boxShadow: checked
          ? `inset 0 0 0 1px color-mix(in srgb, ${color} 45%, transparent), 0 0 12px -3px ${color}`
          : "inset 1px 1px 0 rgba(0,0,0,.6)",
      }}
    >
      <span
        className="block transition-all duration-150"
        style={{
          width: size * 0.42,
          height: size * 0.42,
          background: checked ? color : "transparent",
          boxShadow: checked ? `0 0 8px ${color}` : "none",
        }}
      />
    </button>
  );
}

/* ---------------------------------- misc ----------------------------------- */

export function StatBlock({
  label,
  value,
  suffix,
  tone = "ice",
  hint,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  tone?: "ice" | "gold" | "emerald" | "red";
  hint?: string;
}) {
  const tones = {
    ice: "text-ice",
    gold: "text-gold",
    emerald: "text-emerald2",
    red: "text-redstone",
  };
  return (
    <div className="block-raised p-3">
      <div className="label-micro">{label}</div>
      <div
        className={cn(
          "pixel mt-2 flex items-baseline gap-1 text-2xl sm:text-[26px]",
          tones[tone],
        )}
      >
        <span className="ice-glow">{value}</span>
        {suffix ? (
          <span className="pixel text-[10px] text-fgmuted">{suffix}</span>
        ) : null}
      </div>
      {hint ? (
        <div className="mt-1 text-[11px] leading-tight text-fgmuted">{hint}</div>
      ) : null}
    </div>
  );
}

export function EmptyState({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "block-inset px-4 py-6 text-center text-[12px] text-fgmuted",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Tag({
  children,
  color = "var(--color-ice)",
  className,
}: {
  children: React.ReactNode;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "pixel inline-flex shrink-0 items-center whitespace-nowrap rounded-[2px] border px-2 py-[3px] text-[9px] leading-none uppercase",
        className,
      )}
      style={{
        color,
        borderColor: `color-mix(in srgb, ${color} 40%, transparent)`,
        background: `color-mix(in srgb, ${color} 12%, transparent)`,
      }}
    >
      {children}
    </span>
  );
}

export function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 px-1 py-4">
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 animate-pulse bg-ice"
            style={{ animationDelay: `${i * 140}ms` }}
          />
        ))}
      </span>
      <span className="label-micro">{label}</span>
    </div>
  );
}
