import {
  Bell,
  Check,
  FolderInput,
  Pencil,
  Pin,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { ScheduleImage } from "../components/schedule-image";
import {
  BlockCheck,
  EmptyState,
  FieldLabel,
  Loader,
  Panel,
  PixelButton,
  SectionTitle,
  SelectInput,
  Tag,
  TextArea,
  TextInput,
} from "../components/ui/kit";
import { shortDate, toKey } from "../lib/dates";
import {
  useCreateNote,
  useDeleteNote,
  useNotes,
  useUpdateNote,
  type Note,
} from "../queries/notes";
import {
  useCreateReminder,
  useDeleteReminder,
  useReminders,
  useUpdateReminder,
  type Reminder,
} from "../queries/reminders";
import { useSubjects } from "../queries/subjects";

/* ---------------------------------- notes ---------------------------------- */

function NoteCard({
  note,
  subjectName,
  subjectColor,
}: {
  note: Note;
  subjectName?: string;
  subjectColor?: string;
}) {
  const update = useUpdateNote();
  const remove = useDeleteNote();
  const subjects = useSubjects();
  const subjectList = subjects.data ?? [];

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title ?? "");
  const [body, setBody] = useState(note.body);
  const [subjectId, setSubjectId] = useState(
    note.subjectId ? String(note.subjectId) : "",
  );

  /** Reload the fields from the note, so Cancel always restores the saved version. */
  function reset() {
    setTitle(note.title ?? "");
    setBody(note.body);
    setSubjectId(note.subjectId ? String(note.subjectId) : "");
  }

  function startEditing() {
    reset();
    setEditing(true);
  }

  function cancel() {
    reset();
    setEditing(false);
  }

  function save() {
    const text = body.trim();
    if (!text) return;
    update.mutate(
      {
        id: note.id,
        title: title.trim() || null,
        body: text,
        subjectId: subjectId ? Number(subjectId) : null,
      },
      { onSuccess: () => setEditing(false) },
    );
  }

  if (editing) {
    return (
      <article className="block-raised space-y-3 p-3">
        <div>
          <FieldLabel>Title (optional)</FieldLabel>
          <TextInput
            value={title}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Photosynthesis steps"
          />
        </div>
        <div>
          <FieldLabel>Note</FieldLabel>
          <TextArea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            // Escape backs out, Cmd/Ctrl+Enter saves — the note stays keyboard-only.
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                cancel();
              }
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                save();
              }
            }}
          />
        </div>
        <div>
          <FieldLabel>Subject (optional)</FieldLabel>
          <SelectInput
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
          >
            <option value="">No subject</option>
            {subjectList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className="flex gap-2">
          <PixelButton
            onClick={save}
            disabled={!body.trim() || update.isPending}
          >
            <Check size={13} strokeWidth={2.6} /> Save changes
          </PixelButton>
          <PixelButton variant="ghost" onClick={cancel}>
            Cancel
          </PixelButton>
        </div>
      </article>
    );
  }

  return (
    <article className="block-raised group relative p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {note.title ? (
            <h3 className="pixel truncate text-[11px] text-icebright uppercase">
              {note.title}
            </h3>
          ) : null}
          <p className="mt-1.5 text-[13px] leading-relaxed whitespace-pre-wrap text-fg">
            {note.body}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-1">
          <button
            type="button"
            aria-label="Edit note"
            onClick={startEditing}
            className="text-fgmuted/50 transition hover:text-icebright"
          >
            <Pencil size={14} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            aria-label={note.pinned ? "Unpin note" : "Pin note"}
            onClick={() => update.mutate({ id: note.id, pinned: !note.pinned })}
            className={
              note.pinned
                ? "text-ice transition"
                : "text-fgmuted/50 transition hover:text-ice"
            }
          >
            <Pin size={14} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            aria-label="Move to Archived Notes"
            title="Move to Archived Notes"
            onClick={() => update.mutate({ id: note.id, archived: true })}
            className="text-fgmuted/50 transition hover:text-gold"
          >
            <FolderInput size={14} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            aria-label="Delete note"
            onClick={() => remove.mutate({ id: note.id })}
            className="text-fgmuted/50 transition hover:text-redstone"
          >
            <Trash2 size={14} strokeWidth={2.2} />
          </button>
        </div>
      </div>
      <div className="mt-2.5 flex items-center gap-2">
        {subjectName ? (
          <Tag color={subjectColor}>{subjectName}</Tag>
        ) : null}
        {note.pinned ? <Tag color="var(--color-gold)">Pinned</Tag> : null}
        <span className="label-micro ml-auto normal-case">
          {shortDate(toKey(new Date(note.createdAt)))}
        </span>
      </div>
    </article>
  );
}

function NotesBox() {
  const notes = useNotes();
  const subjects = useSubjects();
  const create = useCreateNote();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const list = notes.data ?? [];
  const subjectList = subjects.data ?? [];

  function save() {
    const text = body.trim();
    if (!text) return;
    create.mutate(
      {
        title: title.trim() || null,
        body: text,
        subjectId: subjectId ? Number(subjectId) : null,
      },
      {
        onSuccess: () => {
          setTitle("");
          setBody("");
          setSubjectId("");
          setOpen(false);
        },
      },
    );
  }

  return (
    <Panel>
      <SectionTitle
        icon={<StickyNote size={14} strokeWidth={2.4} />}
        hint={`${list.length} ${list.length === 1 ? "card" : "cards"}`}
      >
        Notes
      </SectionTitle>

      {open ? (
        <div className="block-inset mb-4 space-y-3 p-3">
          <div>
            <FieldLabel>Title (optional)</FieldLabel>
            <TextInput
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Photosynthesis steps"
            />
          </div>
          <div>
            <FieldLabel>Note</FieldLabel>
            <TextArea
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Type anything you want to remember..."
            />
          </div>
          <div>
            <FieldLabel>Subject (optional)</FieldLabel>
            <SelectInput
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
            >
              <option value="">No subject</option>
              {subjectList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </SelectInput>
          </div>
          <div className="flex gap-2">
            <PixelButton
              onClick={save}
              disabled={!body.trim() || create.isPending}
            >
              Save card
            </PixelButton>
            <PixelButton
              variant="ghost"
              onClick={() => {
                setOpen(false);
                setTitle("");
                setBody("");
                setSubjectId("");
              }}
            >
              Cancel
            </PixelButton>
          </div>
        </div>
      ) : (
        <PixelButton className="mb-4 w-full" onClick={() => setOpen(true)}>
          <Plus size={13} strokeWidth={2.6} /> New note card
        </PixelButton>
      )}

      {notes.isLoading ? (
        <Loader label="Loading notes" />
      ) : list.length === 0 ? (
        <EmptyState>
          No note cards yet. Add one and it stays here for you.
        </EmptyState>
      ) : (
        <div className="space-y-2.5">
          {list.map((n) => {
            const subject = subjectList.find((s) => s.id === n.subjectId);
            return (
              <NoteCard
                key={n.id}
                note={n}
                subjectName={subject?.name}
                subjectColor={subject?.color}
              />
            );
          })}
        </div>
      )}
    </Panel>
  );
}

/* -------------------------------- reminders -------------------------------- */

function ReminderRow({ reminder }: { reminder: Reminder }) {
  const update = useUpdateReminder();
  const remove = useDeleteReminder();

  return (
    <div className="block-raised flex items-center gap-3 p-2.5">
      <BlockCheck
        checked={reminder.done}
        size={18}
        color="var(--color-gold)"
        onChange={() => update.mutate({ id: reminder.id, done: !reminder.done })}
      />
      <span
        className={
          reminder.done
            ? "min-w-0 flex-1 text-[13px] text-fgmuted line-through"
            : "min-w-0 flex-1 text-[13px] text-fg"
        }
      >
        {reminder.text}
      </span>
      <button
        type="button"
        aria-label="Delete reminder"
        onClick={() => remove.mutate({ id: reminder.id })}
        className="shrink-0 text-fgmuted/50 transition hover:text-redstone"
      >
        <Trash2 size={14} strokeWidth={2.2} />
      </button>
    </div>
  );
}

function RemindersBox() {
  const reminders = useReminders();
  const create = useCreateReminder();
  const [text, setText] = useState("");

  const list = reminders.data ?? [];
  const openCount = list.filter((r) => !r.done).length;

  function add() {
    const trimmed = text.trim();
    if (!trimmed) return;
    create.mutate({ text: trimmed }, { onSuccess: () => setText("") });
  }

  return (
    <Panel>
      <SectionTitle
        icon={<Bell size={14} strokeWidth={2.4} />}
        hint={`${openCount} open`}
      >
        Reminders
      </SectionTitle>

      <div className="mb-4 flex gap-2">
        <TextInput
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") add();
          }}
          placeholder="Bring lab coat on Sunday"
        />
        <PixelButton
          onClick={add}
          disabled={!text.trim() || create.isPending}
          className="shrink-0"
        >
          <Plus size={13} strokeWidth={2.6} /> Add
        </PixelButton>
      </div>

      {reminders.isLoading ? (
        <Loader label="Loading reminders" />
      ) : list.length === 0 ? (
        <EmptyState>
          Nothing here yet. Type a reminder above and press Enter.
        </EmptyState>
      ) : (
        <div className="space-y-2">
          {list.map((r) => (
            <ReminderRow key={r.id} reminder={r} />
          ))}
        </div>
      )}
    </Panel>
  );
}

/* ---------------------------------- page ----------------------------------- */

export default function NotesPage() {
  return (
    <div className="space-y-5">
      <header className="rise">
        <div className="label-micro">Your own space</div>
        <h1 className="pixel mt-1.5 text-xl text-icebright sm:text-2xl">
          Notes &amp; Reminders
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-fgmuted">
          Two boxes that are just yours. Note cards for anything you want to
          keep, reminders for the small stuff you keep forgetting.
        </p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
        <NotesBox />
        <RemindersBox />
      </div>

      <ScheduleImage />
    </div>
  );
}
