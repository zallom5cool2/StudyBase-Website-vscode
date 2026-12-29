import { CalendarRange, ImageUp, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import {
  useClearScheduleImage,
  useScheduleImage,
  useUploadScheduleImage,
} from "../queries/schedule";
import { cn } from "../lib/utils";
import { Loader, Panel, PixelButton, SectionTitle } from "./ui/kit";

const MAX_MB = 10;

/** One large drag-and-drop slot for the class schedule picture. */
export function ScheduleImage() {
  const current = useScheduleImage();
  const upload = useUploadScheduleImage();
  const clear = useClearScheduleImage();

  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const url = current.data?.url ?? null;
  const busy = upload.isPending || clear.isPending;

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
    upload.mutate(file, {
      onError: () => setError("Upload failed. Try again."),
    });
  }

  return (
    <Panel>
      <SectionTitle
        icon={<CalendarRange size={14} strokeWidth={2.4} />}
        hint={url ? "Saved" : "Drag an image in"}
      >
        Class schedule
      </SectionTitle>

      {current.isLoading ? (
        <Loader label="Loading schedule" />
      ) : url ? (
        <div className="space-y-3">
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="block-inset block overflow-hidden p-2"
          >
            <img
              src={url}
              alt="Class schedule"
              className="mx-auto block max-h-[560px] w-full object-contain"
            />
          </a>
          <div className="flex flex-wrap items-center gap-2">
            <PixelButton
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <ImageUp size={13} strokeWidth={2.4} />
              Replace
            </PixelButton>
            <PixelButton
              variant="danger"
              onClick={() => clear.mutate({})}
              disabled={busy}
            >
              <Trash2 size={13} strokeWidth={2.4} />
              Remove
            </PixelButton>
            <span className="label-micro">Tap the image to open it full size</span>
          </div>
        </div>
      ) : (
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
          disabled={busy}
          className={cn(
            "block-inset flex min-h-[240px] w-full flex-col items-center justify-center gap-3 p-6 text-center transition-colors sm:min-h-[300px]",
            dragging && "bg-ice/10",
          )}
        >
          {upload.isPending ? (
            <Loader label="Uploading" />
          ) : (
            <>
              <ImageUp size={34} strokeWidth={1.8} className="text-ice" />
              <span className="pixel text-[13px] text-icebright uppercase">
                Drop your schedule here
              </span>
              <span className="max-w-sm text-[13px] leading-relaxed text-fgmuted">
                Drag a photo or screenshot of your class schedule into this box,
                or click to choose one. It stays here until you remove it.
              </span>
            </>
          )}
        </button>
      )}

      {error ? (
        <p className="mt-3 text-[13px] text-redstone">{error}</p>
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
    </Panel>
  );
}
