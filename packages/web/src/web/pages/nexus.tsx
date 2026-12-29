import { AudioLines, Eraser, Mic, Send, Square, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
  getVoiceChoice,
  listenOnce,
  listeningSupported,
  listVoices,
  primeSpeech,
  setVoiceChoice,
  speak,
  speakingSupported,
  stopSpeaking,
  voiceLabel,
  warmVoices,
} from "../lib/speech";
import { useAskNexus, useClearNexusMemory, useNexusHistory } from "../queries/nexus";
import { Panel, PixelButton, SelectInput, TextInput } from "../components/ui/kit";

type State = "ready" | "listening" | "thinking" | "speaking";

type Turn = { who: "you" | "nexus"; text: string };

const CAPTION: Record<State, string> = {
  ready: "Tap to speak",
  listening: "N.E.X.U.S. is listening...",
  thinking: "N.E.X.U.S. is thinking...",
  speaking: "N.E.X.U.S. is speaking...",
};

const SUGGESTIONS = [
  "What do I have today?",
  "What should I start with?",
  "What is due tomorrow?",
  "Give me a study tip.",
];

export default function NexusPage() {
  const [state, setState] = useState<State>("ready");
  const [partial, setPartial] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [typed, setTyped] = useState("");
  const [voices, setVoices] = useState<{ name: string; lang: string }[]>([]);
  const [voiceName, setVoiceName] = useState<string>(() => getVoiceChoice() ?? "");
  const cancelRef = useRef<(() => void) | null>(null);
  const hydratedRef = useRef(false);
  const ask = useAskNexus();
  const history = useNexusHistory();
  const clearMemory = useClearNexusMemory();

  // Pull the stored conversation in once per visit. The invalidation after every
  // ask must not re-run this, or every reply would be duplicated on screen.
  useEffect(() => {
    if (hydratedRef.current) return;
    const rows = history.data;
    if (!rows) return;
    hydratedRef.current = true;
    if (rows.length === 0) return;
    setTurns((prev) =>
      prev.length > 0
        ? prev
        : rows.map((m) => ({
            who: m.role === "assistant" ? ("nexus" as const) : ("you" as const),
            text: m.content,
          })),
    );
  }, [history.data]);

  const canListen = listeningSupported();
  const canSpeak = speakingSupported();

  useEffect(() => {
    warmVoices();
    // Voice lists arrive late in most browsers — poll briefly, then settle.
    const read = () => setVoices(listVoices().map((v) => ({ name: v.name, lang: v.lang })));
    read();
    const timers = [300, 900, 2000].map((ms) => setTimeout(read, ms));
    return () => {
      timers.forEach(clearTimeout);
      cancelRef.current?.();
      stopSpeaking();
    };
  }, []);

  function sayIt(text: string) {
    if (!canSpeak) {
      setState("ready");
      return;
    }
    setState("speaking");
    // speak() is synchronous and never throws — the callback always fires.
    speak(text, () => setState("ready"));
  }

  async function run(question: string) {
    const clean = question.trim();
    if (!clean) return;
    setPartial("");
    setNotice(null);
    setTurns((prev) => [...prev, { who: "you", text: clean }]);
    setState("thinking");

    let answer: string;
    try {
      const result = await ask.mutateAsync({ question: clean });
      answer = result.answer;
    } catch (error) {
      const detail = (error as Error)?.message ?? "unknown error";
      setTurns((prev) => [
        ...prev,
        // Show the real server error, never a canned "reasoning core" line —
        // a fake apology hides whether the AI is misconfigured or just blipped.
        { who: "nexus", text: detail },
      ]);
      setNotice(`Request failed: ${detail}`);
      setState("ready");
      return;
    }

    // The answer is already earned — a speech failure must never turn it into an error.
    setTurns((prev) => [...prev, { who: "nexus", text: answer }]);
    sayIt(answer);
  }

  async function handleCircle() {
    // Must run inside the tap's call stack, before any await, or iOS and Safari
    // will refuse to play the reply later on.
    primeSpeech();

    if (state === "speaking") {
      stopSpeaking();
      setState("ready");
      return;
    }
    if (state === "listening") {
      cancelRef.current?.();
      setState("ready");
      return;
    }
    if (state === "thinking") return;

    if (!canListen) {
      setNotice("This browser cannot listen. Type your question below instead.");
      return;
    }

    stopSpeaking();
    setNotice(null);
    setPartial("");
    setState("listening");

    const session = listenOnce({ onPartial: setPartial });
    cancelRef.current = session.cancel;

    try {
      const heard = await session.promise;
      await run(heard);
    } catch (error) {
      const message = (error as Error).message;
      setState("ready");
      setPartial("");
      if (message !== "aborted") setNotice(message);
    }
  }

  const active = state !== "ready";

  return (
    <div className="space-y-6">
      <Panel>
        <div className="flex flex-col items-center py-8 sm:py-12">
          <div className="pixel text-[20px] tracking-[0.18em] text-icebright sm:text-[26px]">
            N.E.X.U.S.
          </div>
          <div className="mt-2 text-[12.5px] text-fgmuted sm:text-[13.5px]">
            Your StudyBase companion
          </div>

          <button
            type="button"
            onClick={handleCircle}
            aria-label={
              state === "listening"
                ? "Stop listening"
                : state === "speaking"
                  ? "Stop speaking"
                  : "Start listening"
            }
            className="relative mt-9 grid h-[168px] w-[168px] place-items-center rounded-full sm:h-[196px] sm:w-[196px]"
          >
            {active ? (
              <>
                <span className="nexus-ring absolute inset-0 rounded-full border border-ice/45" />
                <span className="nexus-ring nexus-ring-2 absolute inset-0 rounded-full border border-ice/30" />
              </>
            ) : null}

            <span
              className={cn(
                "absolute inset-[14px] rounded-full border transition-all duration-300",
                state === "listening"
                  ? "border-ice/70 bg-ice/20 shadow-[0_0_46px_rgba(140,232,255,.42),inset_0_0_30px_rgba(140,232,255,.22)]"
                  : state === "thinking"
                    ? "border-ice/50 bg-ice/12 shadow-[0_0_30px_rgba(140,232,255,.26)]"
                    : state === "speaking"
                      ? "border-emerald-300/60 bg-ice/14 shadow-[0_0_40px_rgba(92,230,168,.32)]"
                      : "border-ice/35 bg-ice/8 shadow-[0_0_22px_rgba(140,232,255,.16)]",
              )}
            />

            <span
              className={cn(
                "relative grid h-[86px] w-[86px] place-items-center rounded-full border transition-colors duration-300 sm:h-[100px] sm:w-[100px]",
                active
                  ? "border-ice/60 bg-[#0d1c26] text-icebright"
                  : "border-edge bg-panel2 text-ice",
              )}
            >
              {state === "speaking" ? (
                <AudioLines size={34} strokeWidth={2} className="nexus-pulse" />
              ) : state === "thinking" ? (
                <span className="nexus-pulse block h-4 w-4 rounded-full bg-ice" />
              ) : (
                <Mic size={34} strokeWidth={2} />
              )}
            </span>
          </button>

          <div className="pixel mt-7 min-h-[18px] text-[11px] tracking-[0.1em] text-ice uppercase">
            {CAPTION[state]}
          </div>

          {partial ? (
            <div className="mt-3 max-w-md text-center text-[13px] text-fgmuted italic">
              {partial}
            </div>
          ) : null}

          {notice ? (
            <div className="mt-3 max-w-md text-center text-[12px] text-redstone">
              {notice}
            </div>
          ) : null}

          {state === "speaking" ? (
            <div className="mt-4">
              <PixelButton
                variant="ghost"
                onClick={() => {
                  stopSpeaking();
                  setState("ready");
                }}
              >
                <Square size={12} strokeWidth={2.4} />
                Stop
              </PixelButton>
            </div>
          ) : null}

          {canSpeak && voices.length > 1 ? (
            <div className="mt-6 flex items-center gap-2">
              <span className="pixel text-[9.5px] tracking-[0.12em] text-fgmuted uppercase">
                Voice
              </span>
              <SelectInput
                className="max-w-[220px]"
                value={voiceName}
                aria-label="N.E.X.U.S. voice"
                onChange={(e) => {
                  const next = e.target.value;
                  setVoiceName(next);
                  setVoiceChoice(next || null);
                  // Fired from a real change event, so this doubles as a preview.
                  primeSpeech();
                  stopSpeaking();
                  speak("Voice set. At your service, Selim.", () => {});
                }}
              >
                <option value="">Automatic</option>
                {voices.map((v) => (
                  <option key={`${v.name}-${v.lang}`} value={v.name}>
                    {voiceLabel(v.name) ?? v.name}
                  </option>
                ))}
              </SelectInput>
            </div>
          ) : null}

          {turns.length === 0 && state === "ready" ? (
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    primeSpeech();
                    void run(s);
                  }}
                  className="rounded-[3px] border border-edge bg-panel2/60 px-3 py-1.5 text-[11.5px] text-fgmuted transition-colors hover:border-ice/40 hover:text-icebright"
                >
                  {s}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </Panel>

      {turns.length > 0 ? (
        <Panel>
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="pixel text-[9.5px] tracking-[0.12em] text-fgmuted uppercase">
              Conversation
            </span>
            <PixelButton
              variant="ghost"
              disabled={clearMemory.isPending}
              onClick={async () => {
                stopSpeaking();
                try {
                  await clearMemory.mutateAsync({});
                } catch (error) {
                  setNotice(`Could not clear memory: ${(error as Error)?.message ?? "unknown error"}`);
                  return;
                }
                hydratedRef.current = true;
                setTurns([]);
                setState("ready");
              }}
            >
              <Eraser size={12} strokeWidth={2.4} />
              Clear memory
            </PixelButton>
          </div>
          <div className="space-y-4">
            {turns.map((turn, i) => (
              <div key={`${turn.who}-${i}`}>
                <div
                  className={cn(
                    "pixel text-[9.5px] tracking-[0.12em] uppercase",
                    turn.who === "you" ? "text-fgmuted" : "text-ice",
                  )}
                >
                  {turn.who === "you" ? "You" : "N.E.X.U.S."}
                </div>
                <div
                  className={cn(
                    "mt-1 text-[13.5px] leading-relaxed",
                    turn.who === "you" ? "text-fg" : "text-icebright",
                  )}
                >
                  {turn.text}
                </div>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}

      <Panel>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            primeSpeech();
            const q = typed;
            setTyped("");
            void run(q);
          }}
        >
          <TextInput
            className="flex-1"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={
              canListen ? "Or type a question" : "Type a question for N.E.X.U.S."
            }
          />
          <PixelButton type="submit" disabled={!typed.trim() || state === "thinking"}>
            <Send size={12} strokeWidth={2.4} />
            Ask
          </PixelButton>
        </form>
      </Panel>
    </div>
  );
}
