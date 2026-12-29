import { Moon, Pin, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { isPast, relativeLabel, shortDate, todayKey } from "../lib/dates";
import { KIND_COLOR, KIND_LABEL } from "../lib/study";
import type { Subject } from "../queries/subjects";
import {
  type Task,
  useDeleteTask,
  usePinTask,
  useToggleTask,
  useUpdateTask,
} from "../queries/tasks";
import { BlockCheck, Tag } from "./ui/kit";

export function TaskRow({
  task,
  subject,
  showDate = true,
  showSubject = true,
}: {
  task: Task;
  subject?: Subject;
  showDate?: boolean;
  showSubject?: boolean;
}) {
  const toggle = useToggleTask();
  const update = useUpdateTask();
  const pin = usePinTask();
  const remove = useDeleteTask();
  const today = todayKey();
  const overdue = !task.completed && isPast(task.dueDate, today);
  const color = subject?.color ?? KIND_COLOR[task.kind] ?? "#8CE8FF";
  const relative = relativeLabel(task.dueDate, today);
  /** Keep the chip short: "Today" alone beats "17 Aug - Today". */
  const dateLabel = /^(today|tomorrow|yesterday)$/i.test(relative)
    ? relative
    : shortDate(task.dueDate);

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-[3px] border px-3 py-2.5 transition-colors duration-150",
        task.completed
          ? "border-edge/40 bg-panel/40"
          : task.pinned
            ? "border-gold/45 bg-gold/[0.06] hover:border-gold/70"
            : "border-edge bg-panel2/70 hover:border-ice/35",
      )}
      style={{ borderLeft: `3px solid ${task.completed ? "#1c2c39" : color}` }}
    >
      <div className="pt-0.5">
        <BlockCheck
          checked={task.completed}
          color={color}
          onChange={() => toggle.mutate({ id: task.id, completed: !task.completed })}
        />
      </div>

      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "text-[13.5px] leading-snug break-words",
            task.completed ? "text-fgmuted line-through" : "text-fg",
          )}
        >
          {task.title}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-2">
          {showSubject && subject ? (
            <Tag color={subject.color}>{subject.name}</Tag>
          ) : null}
          <Tag color={KIND_COLOR[task.kind] ?? "#8CE8FF"}>
            {KIND_LABEL[task.kind] ?? task.kind}
          </Tag>
          {task.pinned && !task.completed ? (
            <Tag color="#FFC663">Pinned</Tag>
          ) : null}
          {task.priority === "high" && !task.completed ? (
            <Tag color="#FF6B6B">Priority</Tag>
          ) : null}
          {showDate ? (
            <Tag color={overdue ? "#FFC663" : "#7E97A5"}>
              {overdue ? `Overdue ${shortDate(task.dueDate)}` : dateLabel}
            </Tag>
          ) : null}
        </div>
        {task.notes ? (
          <div className="mt-1.5 text-[11.5px] text-fgmuted">{task.notes}</div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          aria-label={task.pinned ? "Unpin task" : "Pin task"}
          aria-pressed={task.pinned}
          title={task.pinned ? "Unpin from top" : "Pin to top"}
          onClick={() => pin.mutate({ id: task.id, pinned: !task.pinned })}
          className={cn(
            "grid h-7 w-7 place-items-center rounded-[2px] border transition-colors",
            task.pinned
              ? "border-gold/55 bg-gold/15 text-gold"
              : "border-transparent text-fgmuted/50 hover:border-edge hover:text-gold",
          )}
        >
          <Pin
            size={13}
            strokeWidth={2.2}
            className={task.pinned ? "rotate-0" : "-rotate-45"}
          />
        </button>
        <button
          type="button"
          aria-label="Flag for tonight"
          title="Finish tonight"
          onClick={() => update.mutate({ id: task.id, tonight: !task.tonight })}
          className={cn(
            "grid h-7 w-7 place-items-center rounded-[2px] border transition-colors",
            task.tonight
              ? "border-ice/50 bg-ice/15 text-ice"
              : "border-transparent text-fgmuted/50 hover:border-edge hover:text-ice",
          )}
        >
          <Moon size={13} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          aria-label="Delete task"
          onClick={() => remove.mutate({ id: task.id })}
          className="grid h-7 w-7 place-items-center rounded-[2px] border border-transparent text-fgmuted/40 transition-colors hover:border-redstone/40 hover:text-redstone"
        >
          <Trash2 size={13} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
