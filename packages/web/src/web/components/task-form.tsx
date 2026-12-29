import { Pin, Plus } from "lucide-react";
import { useState } from "react";
import { todayKey } from "../lib/dates";
import { cn } from "../lib/utils";
import { KIND_LABEL } from "../lib/study";
import { useSubjects } from "../queries/subjects";
import { useCreateTask } from "../queries/tasks";
import {
  FieldLabel,
  PixelButton,
  SelectInput,
  TextInput,
} from "./ui/kit";

type Kind = "homework" | "assignment" | "project" | "revision";

export function TaskForm({
  defaultDate,
  defaultSubjectId,
  defaultKind = "homework",
  lockDate = false,
  onAdded,
}: {
  defaultDate?: string;
  defaultSubjectId?: number | null;
  defaultKind?: Kind;
  lockDate?: boolean;
  onAdded?: () => void;
}) {
  const subjects = useSubjects();
  const create = useCreateTask();

  const [title, setTitle] = useState("");
  const [subjectId, setSubjectId] = useState<string>(
    defaultSubjectId ? String(defaultSubjectId) : "",
  );
  const [kind, setKind] = useState<Kind>(defaultKind);
  const [date, setDate] = useState(defaultDate ?? todayKey());
  const [priority, setPriority] = useState("normal");
  const [tonight, setTonight] = useState(false);
  const [pinned, setPinned] = useState(false);

  const effectiveDate = lockDate ? (defaultDate ?? todayKey()) : date;

  function submit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    create.mutate(
      {
        title: trimmed,
        subjectId: subjectId ? Number(subjectId) : null,
        kind,
        dueDate: effectiveDate,
        tonight,
        pinned,
        priority: priority as "low" | "normal" | "high",
      },
      {
        onSuccess: () => {
          setTitle("");
          setTonight(false);
          setPinned(false);
          onAdded?.();
        },
      },
    );
  }

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div>
        <FieldLabel>Task</FieldLabel>
        <TextInput
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Physics worksheet pages 40-42"
        />
      </div>

      <div
        className={cn(
          // min-w-0 on the cells matters: a native date input has a wide intrinsic
          // width, and grid items default to min-width:auto, so without this the
          // Due box overflows its column and butts against Priority.
          "grid gap-x-4 gap-y-2.5 [&>div]:min-w-0",
          lockDate ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4",
        )}
      >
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
          <FieldLabel>Type</FieldLabel>
          <SelectInput
            value={kind}
            onChange={(e) => setKind(e.target.value as Kind)}
          >
            {Object.entries(KIND_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectInput>
        </div>
        {lockDate ? null : (
          // On the narrow 2-column layout Due takes a full row of its own, so the
          // wide native date box never sits beside Priority. From sm up the grid has
          // four columns and there is room for both side by side.
          <div className="col-span-2 sm:col-span-1">
            <FieldLabel>Due</FieldLabel>
            <TextInput
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              // Slightly narrower than its column so there is always clear space
              // before Priority, even where Safari renders the native date box wider.
              className="w-[86%] min-w-0 px-1.5 text-[11px]"
            />
          </div>
        )}
        <div>
          <FieldLabel>Priority</FieldLabel>
          <SelectInput
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="normal">Normal</option>
            <option value="high">High</option>
          </SelectInput>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-[11.5px] text-fgmuted select-none">
            <input
              type="checkbox"
              checked={tonight}
              onChange={(e) => setTonight(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#8CE8FF]"
            />
            Finish tonight
          </label>
          {/* Pinning at creation time, so an important task starts at the top of
              every list instead of needing a second tap after it is added. */}
          <label className="flex cursor-pointer items-center gap-2 text-[11.5px] text-fgmuted select-none">
            <input
              type="checkbox"
              checked={pinned}
              onChange={(e) => setPinned(e.target.checked)}
              className="h-3.5 w-3.5 accent-[#FFC663]"
            />
            <span className="inline-flex items-center gap-1">
              <Pin size={11} strokeWidth={2.4} />
              Pin to top
            </span>
          </label>
        </div>
        <PixelButton type="submit" disabled={create.isPending || !title.trim()}>
          <Plus size={13} strokeWidth={2.6} />
          {create.isPending ? "Adding" : "Add task"}
        </PixelButton>
      </div>
    </form>
  );
}
