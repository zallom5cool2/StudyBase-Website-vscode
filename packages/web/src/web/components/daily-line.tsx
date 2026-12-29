import { RefreshCw, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  primeSpeech,
  speak,
  speakingSupported,
  stopSpeaking,
} from "../lib/speech";
import { useNexusDaily, useRefreshNexusDaily } from "../queries/nexus";
import { PixelButton } from "./ui/kit";

/**
 * "Base Report" — the three-sentence N.E.X.U.S. line at the top of Home.
 *
 * Deliberately quiet: while it is loading, or if the AI call failed, the whole
 * panel renders nothing at all rather than showing a spinner or an error. Home
 * should never get taller or noisier because of a feature that is only advice.
 */
export function DailyLine() {
  const daily = useNexusDaily();
  const refresh = useRefreshNexusDaily();
  const [speaking, setSpeaking] = useState(false);
  /** When the last tap happened, so the poll below gives the engine time to start. */
  const tappedAt = useRef(0);

  const line = daily.data?.line ?? null;

  // Never leave the phone talking to an empty room after a navigation.
  useEffect(() => stopSpeaking, []);

  /**
   * The button mirrors the speech engine, not a flag of our own.
   *
   * iOS Safari is unreliable about firing onend — and sometimes fires it before
   * audio actually starts — so trusting the callback alone left the icon stuck
   * showing the opposite of what was happening. Polling the engine keeps the
   * label honest no matter which way Safari misbehaves.
   */
  useEffect(() => {
    if (!speakingSupported()) return;
    const id = window.setInterval(() => {
      const engine = window.speechSynthesis;
      const live = engine.speaking || engine.pending;
      // Grace period: right after a tap the engine can report "not speaking"
      // for a moment while it spins up. Don't flip the label during that.
      if (!live && Date.now() - tappedAt.current < 2500) return;
      setSpeaking(live);
    }, 300);
    return () => window.clearInterval(id);
  }, []);

  if (!line) return null;

  const toggleSpeak = () => {
    if (speaking) {
      tappedAt.current = 0;
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    // iOS only allows playback started inside the tap's own call stack.
    primeSpeech();
    stopSpeaking();
    tappedAt.current = Date.now();
    setSpeaking(true);
    // The poll above owns the state from here; this only catches an instant finish.
    speak(line, () => {});
  };

  return (
    <section className="block-panel relative overflow-hidden p-4 sm:p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px] bg-ice/70"
      />
      <div className="mb-2.5 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-2">
          <span className="pixel whitespace-nowrap text-[11px] text-icebright uppercase sm:text-[12px]">
            Base Report
          </span>
          {/* Narrow phones keep the title on one line; the byline is a bonus. */}
          <span className="label-micro hidden whitespace-nowrap opacity-70 sm:inline">
            · from N.E.X.U.S.
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {speakingSupported() && (
            <PixelButton
              variant="ghost"
              size="sm"
              onClick={toggleSpeak}
              title={speaking ? "Stop reading" : "Read it out loud"}
              aria-label={speaking ? "Stop reading" : "Read the report out loud"}
            >
              {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
              <span>{speaking ? "Stop" : "Read"}</span>
            </PixelButton>
          )}
          <PixelButton
            variant="ghost"
            size="sm"
            disabled={refresh.isPending}
            onClick={() => {
              stopSpeaking();
              setSpeaking(false);
              refresh.mutate({ refresh: true });
            }}
            title="Write a new one"
            aria-label="Write a new report"
          >
            <RefreshCw
              size={13}
              className={refresh.isPending ? "animate-spin" : undefined}
            />
          </PixelButton>
        </div>
      </div>
      <p className="text-[14.5px] leading-[1.65] text-fg sm:text-[15.5px]">
        {refresh.isPending ? "Thinking…" : line}
      </p>
    </section>
  );
}
