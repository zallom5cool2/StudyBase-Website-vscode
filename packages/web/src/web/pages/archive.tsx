import {
  ArrowLeft,
  Check,
  Folder,
  FolderOpen,
  ImagePlus,
  Images,
  Pencil,
  Pin,
  Plus,
  Trash2,
  Undo2,
} from "lucide-react";
import { useRef, useState } from "react";
import {
  EmptyState,
  FieldLabel,
  Loader,
  Panel,
  PixelButton,
  SectionTitle,
  Tag,
  TextArea,
  TextInput,
} from "../components/ui/kit";
import { shortDate, toKey } from "../lib/dates";
import { cn } from "../lib/utils";
import {
  useDeleteNoteImage,
  useNoteImages,
  useUploadNoteImage,
  type NoteImage,
} from "../queries/note-images";
import {
  useArchivedNotes,
  useCreateNote,
  useDeleteNote,
  useUpdateNote,
  type Note,
} from "../queries/notes";
import { useSubjects } from "../queries/subjects";

const MAX_MB = 10;

/* --------------------------------- pictures -------------------------------- */

/** Shared upload slot. noteId null uploads into the file's loose gallery. */
function ImageDrop({
  subjectId,
  noteId,
  label,
  compact,
}: {
  subjectId: number | null;
  noteId?: number | null;
  label: string;
  compact?: boolean;
}) {
  const upload = useUploadNoteImage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function accept(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("That is not an image file.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`Image is too big. Keep it under ${MAX_MB}MB.`);
      return;
    }
    setError(null);
    upload.mutate(
      { file, subjectId, noteId: noteId ?? null },
      { onError: () => setError("Upload failed. Try again.") },
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          accept(e.dataTransfer.files?.[0]);
        }}
        disabled={upload.isPending}
        className={cn(
          "block-inset flex w-full flex-col items-center justify-center gap-2 text-center transition-colors",
          compact ? "min-h-[84px] p-3" : "min-h-[150px] p-5",
          dragging && "bg-ice/10",
        )}
      >
        {upload.isPending ? (
          <Loader label="Uploading" />
        ) : (
          <>
            <ImagePlus
              size={compact ? 20 : 28}
              strokeWidth={1.9}
              className="text-ice"
            />
            <span className="pixel text-[10px] text-icebright uppercase">
              {label}
            </span>
            <span className="text-[11.5px] leading-relaxed text-fgmuted">
              Drag a picture in or tap to choose one
            </span>
          </>
        )}
      </button>
      {error ? (
        <p className="mt-2 text-[12px] text-redstone">{error}</p>
      ) : null}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          accept(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}

function ImageGrid({ images }: { images: NoteImage[] }) {
  const remove = useDeleteNoteImage();
  if (images.length === 0) return null;
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {images.map((img) => (
        <div key={img.id} className="block-inset group relative p-1.5">
          <a href={img.url} target="_blank" rel="noreferrer" className="block">
            <img
              src={img.url}
              alt={img.caption ?? "Archived picture"}
              loading="lazy"
              className="h-28 w-full object-cover sm:h-32"
            />
          </a>
          <button
            type="button"
            aria-label="Delete picture"
            onClick={() => remove.mutate({ id: img.id })}
            className="absolute top-2 right-2 grid h-6 w-6 place-items-center border border-edge bg-[#070d12]/85 text-fgmuted/80 transition hover:text-redstone"
          >
            <Trash2 size={12} strokeWidth={2.2} />
          </button>
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------- notes ---------------------------------- */

function ArchivedNoteCard({
  note,
  images,
}: {
  note: Note;
  images: NoteImage[];
}) {
  const update = useUpdateNote();
  const remove = useDeleteNote();
  const subjects = useSubjects();
  const subjectList = subjects.data ?? [];

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(note.title ?? "");
  const [body, setBody] = useState(note.body);

  function reset() {
    setTitle(note.title ?? "");
    setBody(note.body);
  }

  function save() {
    const text = body.trim();
    if (!text) return;
    update.mutate(
      { id: note.id, title: title.trim() || null, body: text },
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
          />
        </div>
        <div>
          <FieldLabel>Note</FieldLabel>
          <TextArea
            rows={6}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                reset();
                setEditing(false);
              }
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                save();
              }
            }}
          />
        </div>
        <div>
          <FieldLabel>Move to another file</FieldLabel>
          <select
            value={note.subjectId ? String(note.subjectId) : ""}
            onChange={(e) => {
              if (!e.target.value) return;
              update.mutate({
                id: note.id,
                subjectId: Number(e.target.value),
              });
            }}
            className="pixel w-full border border-edge bg-panel2 px-3 py-2 text-[11px] text-fg uppercase outline-none focus:border-ice/60"
          >
            {subjectList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex gap-2">
          <PixelButton onClick={save} disabled={!body.trim() || update.isPending}>
            <Check size={13} strokeWidth={2.6} /> Save changes
          </PixelButton>
          <PixelButton
            variant="ghost"
            onClick={() => {
              reset();
              setEditing(false);
            }}
          >
            Cancel
          </PixelButton>
        </div>
      </article>
    );
  }

  return (
    <article className="block-raised p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {note.title ? (
            <h3 className="pixel text-[11px] text-icebright uppercase">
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
            onClick={() => {
              reset();
              setEditing(true);
            }}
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
            aria-label="Send back to Notes"
            title="Send back to Notes"
            onClick={() => update.mutate({ id: note.id, archived: false })}
            className="text-fgmuted/50 transition hover:text-emerald2"
          >
            <Undo2 size={14} strokeWidth={2.2} />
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

      {images.length > 0 ? (
        <div className="mt-3">
          <ImageGrid images={images} />
        </div>
      ) : null}

      <div className="mt-3">
        <ImageDrop
          subjectId={note.subjectId}
          noteId={note.id}
          label="Add a picture to this note"
          compact
        />
      </div>

      <div className="mt-2.5 flex items-center gap-2">
        {note.pinned ? <Tag color="var(--color-gold)">Pinned</Tag> : null}
        {images.length > 0 ? (
          <Tag color="var(--color-emerald2)">
            {images.length} {images.length === 1 ? "picture" : "pictures"}
          </Tag>
        ) : null}
        <span className="label-micro ml-auto normal-case">
          {shortDate(toKey(new Date(note.createdAt)))}
        </span>
      </div>
    </article>
  );
}

/* ------------------------------- new note form ------------------------------ */

function NewArchivedNote({ subjectId }: { subjectId: number | null }) {
  const create = useCreateNote();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  function save() {
    const text = body.trim();
    if (!text) return;
    create.mutate(
      { title: title.trim() || null, body: text, subjectId, archived: true },
      {
        onSuccess: () => {
          setTitle("");
          setBody("");
          setOpen(false);
        },
      },
    );
  }

  if (!open) {
    return (
      <PixelButton className="w-full" onClick={() => setOpen(true)}>
        <Plus size={13} strokeWidth={2.6} /> New note in this file
      </PixelButton>
    );
  }

  return (
    <div className="block-inset space-y-3 p-3">
      <div>
        <FieldLabel>Title (optional)</FieldLabel>
        <TextInput
          value={title}
          autoFocus
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Unit 3 vocabulary"
        />
      </div>
      <div>
        <FieldLabel>Note</FieldLabel>
        <TextArea
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Anything you want to keep but do not need right now..."
        />
      </div>
      <div className="flex gap-2">
        <PixelButton onClick={save} disabled={!body.trim() || create.isPending}>
          Save note
        </PixelButton>
        <PixelButton
          variant="ghost"
          onClick={() => {
            setOpen(false);
            setTitle("");
            setBody("");
          }}
        >
          Cancel
        </PixelButton>
      </div>
    </div>
  );
}

/* ---------------------------------- page ----------------------------------- */

export default function ArchivePage() {
  const subjects = useSubjects();
  const notes = useArchivedNotes();
  const images = useNoteImages();
  const [openFile, setOpenFile] = useState<number | null>(null);

  const subjectList = subjects.data ?? [];
  const noteList = notes.data ?? [];
  const imageList = images.data ?? [];

  // One file per subject, in the same order as everywhere else.
  const files = subjectList.map((s) => ({
    id: s.id,
    name: s.name,
    color: s.color,
  }));

  const notesIn = (fileId: number) =>
    noteList.filter((n) => n.subjectId === fileId);
  const imagesIn = (fileId: number) =>
    imageList.filter((i) => i.subjectId === fileId);

  const loading = subjects.isLoading || notes.isLoading || images.isLoading;

  if (openFile !== null) {
    const file = files.find((f) => f.id === openFile);
    const subjectId = openFile;
    const fileNotes = notesIn(openFile);
    const fileImages = imagesIn(openFile);
    const loose = fileImages.filter((i) => i.noteId === null);

    return (
      <div className="space-y-5">
        <header className="rise">
          <button
            type="button"
            onClick={() => setOpenFile(null)}
            className="pixel mb-3 inline-flex items-center gap-2 text-[10px] text-fgmuted uppercase transition hover:text-icebright"
          >
            <ArrowLeft size={13} strokeWidth={2.4} /> All files
          </button>
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border"
              style={{
                color: file?.color,
                borderColor: `color-mix(in srgb, ${file?.color} 45%, transparent)`,
                background: `color-mix(in srgb, ${file?.color} 12%, transparent)`,
              }}
            >
              <FolderOpen size={17} strokeWidth={2.1} />
            </span>
            <div>
              <h1 className="pixel text-xl text-icebright uppercase sm:text-2xl">
                {file?.name}
              </h1>
              <div className="label-micro mt-1 normal-case">
                {fileNotes.length}{" "}
                {fileNotes.length === 1 ? "note" : "notes"} ·{" "}
                {fileImages.length}{" "}
                {fileImages.length === 1 ? "picture" : "pictures"}
              </div>
            </div>
          </div>
        </header>

        <Panel>
          <SectionTitle
            icon={<Pencil size={13} strokeWidth={2.4} />}
            hint="Kept out of the way until you need it"
          >
            Notes in this file
          </SectionTitle>
          <div className="mb-4">
            <NewArchivedNote subjectId={subjectId} />
          </div>
          {fileNotes.length === 0 ? (
            <EmptyState>
              This file is empty. Add a note here, or send one over from the
              Notes page.
            </EmptyState>
          ) : (
            <div className="space-y-2.5">
              {fileNotes.map((n) => (
                <ArchivedNoteCard
                  key={n.id}
                  note={n}
                  images={fileImages.filter((i) => i.noteId === n.id)}
                />
              ))}
            </div>
          )}
        </Panel>

        <Panel>
          <SectionTitle
            icon={<Images size={13} strokeWidth={2.4} />}
            hint={`${loose.length} in the gallery`}
          >
            Picture gallery
          </SectionTitle>
          <div className="space-y-3">
            <ImageDrop
              subjectId={subjectId}
              label="Add a picture to this file"
            />
            {loose.length === 0 ? (
              <EmptyState>
                No loose pictures yet. Drop worksheets, board photos or diagrams
                in here.
              </EmptyState>
            ) : (
              <ImageGrid images={loose} />
            )}
          </div>
        </Panel>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="rise">
        <div className="label-micro">Out of the way</div>
        <h1 className="pixel mt-1.5 text-xl text-icebright sm:text-2xl">
          Archived Notes
        </h1>
        <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-fgmuted">
          A file for every subject. Park the notes and pictures you want to keep
          but do not need on the Notes page right now. Add a subject and its file
          shows up here automatically.
        </p>
      </header>

      {loading ? (
        <Loader label="Loading files" />
      ) : (
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((f) => {
            const n = notesIn(f.id).length;
            const i = imagesIn(f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setOpenFile(f.id)}
                className="block-panel group flex items-start gap-3 p-4 text-left transition-all duration-150 hover:-translate-y-0.5"
                style={{ borderLeft: `3px solid ${f.color}` }}
              >
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border"
                  style={{
                    color: f.color,
                    borderColor: `color-mix(in srgb, ${f.color} 45%, transparent)`,
                    background: `color-mix(in srgb, ${f.color} 12%, transparent)`,
                  }}
                >
                  {n + i > 0 ? (
                    <FolderOpen size={17} strokeWidth={2.1} />
                  ) : (
                    <Folder size={17} strokeWidth={2.1} />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="pixel block text-[12px] text-icebright uppercase">
                    {f.name}
                  </span>
                  <span className="mt-1.5 block text-[11.5px] text-fgmuted">
                    {n + i === 0
                      ? "Empty file"
                      : `${n} ${n === 1 ? "note" : "notes"} · ${i} ${i === 1 ? "picture" : "pictures"}`}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
