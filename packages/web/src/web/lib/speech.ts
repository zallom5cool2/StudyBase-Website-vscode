/**
 * Thin wrappers around the browser's built-in speech APIs.
 * Recognition = Web Speech API (Chrome, Safari, iOS, iPadOS).
 * Speech = speechSynthesis, which every modern browser has.
 * Nothing here calls a paid service.
 *
 * iOS/Safari rule that shapes this file: speechSynthesis.speak() is only
 * allowed to make sound if the audio stack was already unlocked from inside a
 * real user gesture. So voices are cached up front, speak() is fully
 * synchronous (no awaits anywhere before .speak()), and primeSpeech() is called
 * straight from the tap handler to unlock audio before the network round trip.
 */

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
};

function recognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as any;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function listeningSupported(): boolean {
  return recognitionCtor() !== null;
}

export function speakingSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

/**
 * Listen once and resolve with the transcript.
 * Rejects with a short human-readable reason so the UI can show it.
 */
export function listenOnce(handlers: {
  onPartial?: (text: string) => void;
}): { promise: Promise<string>; cancel: () => void } {
  const Ctor = recognitionCtor();
  if (!Ctor) {
    return {
      promise: Promise.reject(new Error("This browser cannot listen.")),
      cancel: () => {},
    };
  }

  const rec = new Ctor();
  rec.lang = "en-US";
  rec.continuous = false;
  rec.interimResults = true;
  rec.maxAlternatives = 1;

  let finalText = "";
  let settled = false;

  const promise = new Promise<string>((resolve, reject) => {
    rec.onresult = (event: any) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? "";
        if (result.isFinal) finalText += text;
        else interim += text;
      }
      handlers.onPartial?.((finalText + interim).trim());
    };

    rec.onerror = (event: any) => {
      // A late error after we already have words is not worth surfacing.
      if (settled) return;
      const code = event?.error;
      if (finalText.trim() && code !== "not-allowed" && code !== "service-not-allowed") {
        return;
      }
      settled = true;
      if (code === "not-allowed" || code === "service-not-allowed") {
        reject(new Error("Microphone access is blocked. Allow it in your browser settings."));
      } else if (code === "no-speech") {
        reject(new Error("I did not hear anything."));
      } else if (code === "aborted") {
        reject(new Error("aborted"));
      } else if (code === "network") {
        reject(new Error("Speech recognition could not reach the network."));
      } else {
        reject(new Error("The microphone had trouble. Try typing instead."));
      }
    };

    rec.onend = () => {
      if (settled) return;
      settled = true;
      const text = finalText.trim();
      if (text) resolve(text);
      else reject(new Error("I did not hear anything."));
    };
  });

  try {
    rec.start();
  } catch {
    // Already running — ignore.
  }

  return { promise, cancel: () => rec.abort() };
}

/**
 * The only three voices N.E.X.U.S. offers, in picker order.
 *
 * `match` is what the device actually calls the voice (iOS/macOS names); `label` is
 * what Selim sees. Anything the device has that is not on this list is hidden from
 * the picker entirely. Order matters twice: it is the order shown, and it is the
 * fallback order for the automatic pick.
 */
const ALLOWED_VOICES = [
  { match: "Daniel", label: "Voice 1" },
  { match: "Moira", label: "Voice 2" },
  { match: "Samantha", label: "Voice 3" },
] as const;

/** The display name for a device voice, or null if it is not one of the three. */
export function voiceLabel(name: string): string | null {
  const lower = name.toLowerCase();
  return ALLOWED_VOICES.find((v) => lower.includes(v.match.toLowerCase()))?.label ?? null;
}

let cachedVoices: SpeechSynthesisVoice[] = [];
let primed = false;

/** Call once on mount so pickVoice() can stay synchronous later. */
export function warmVoices() {
  if (!speakingSupported()) return;
  const read = () => {
    const list = window.speechSynthesis.getVoices();
    if (list.length) cachedVoices = list;
  };
  read();
  window.speechSynthesis.addEventListener?.("voiceschanged", read);
  // Safari sometimes only populates after a couple of ticks.
  setTimeout(read, 300);
  setTimeout(read, 1200);
}

const VOICE_CHOICE_KEY = "nexus_voice";

/**
 * The three offered voices, in ALLOWED_VOICES order, limited to the ones this
 * device actually has. Everything else the device ships is deliberately hidden.
 */
export function listVoices(): SpeechSynthesisVoice[] {
  if (!speakingSupported()) return [];
  if (!cachedVoices.length) cachedVoices = window.speechSynthesis.getVoices();
  const picked: SpeechSynthesisVoice[] = [];
  for (const allowed of ALLOWED_VOICES) {
    const hit = cachedVoices.find((v) =>
      v.name.toLowerCase().includes(allowed.match.toLowerCase()),
    );
    if (hit && !picked.includes(hit)) picked.push(hit);
  }
  return picked;
}

/** Name of the voice he chose by hand, or null for the automatic pick. */
export function getVoiceChoice(): string | null {
  try {
    return localStorage.getItem(VOICE_CHOICE_KEY);
  } catch {
    return null;
  }
}

export function setVoiceChoice(name: string | null) {
  try {
    if (name) localStorage.setItem(VOICE_CHOICE_KEY, name);
    else localStorage.removeItem(VOICE_CHOICE_KEY);
  } catch {
    // Private browsing — the choice just won't persist.
  }
}

function pickVoice(): SpeechSynthesisVoice | null {
  if (!cachedVoices.length) cachedVoices = window.speechSynthesis.getVoices();
  if (!cachedVoices.length) return null;

  const allowed = listVoices();

  // A hand-picked voice always wins, as long as it is still one of the three.
  const chosen = getVoiceChoice();
  if (chosen) {
    const exact = allowed.find((v) => v.name === chosen);
    if (exact) return exact;
  }

  // Automatic: Voice 1, then 2, then 3, whichever this device actually has.
  if (allowed.length) return allowed[0] ?? null;

  // Device has none of the three (Android, some browsers). Rather than go silent,
  // fall back to any English voice — the picker stays empty in that case.
  const english = cachedVoices.filter((v) => v.lang.startsWith("en"));
  return english[0] ?? cachedVoices[0] ?? null;
}

/**
 * Unlock the audio stack. MUST be called synchronously inside a real user
 * gesture (the tap handler), before any await. Without this, iOS and Safari
 * silently drop the later speak() call and nothing is ever heard.
 */
export function primeSpeech() {
  if (!speakingSupported()) return;
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();
    if (!primed) {
      const silent = new SpeechSynthesisUtterance(" ");
      silent.volume = 0;
      silent.rate = 2;
      window.speechSynthesis.speak(silent);
      primed = true;
    }
  } catch {
    // Nothing to do — speak() will simply fall back to silence.
  }
}

export function speechPrimed(): boolean {
  return primed;
}

/**
 * Speak text. Synchronous by design — never await anything before .speak().
 * onDone fires when the utterance ends, errors, or never starts at all, so the
 * UI can always leave the "speaking" state.
 */
export function speak(text: string, onDone: () => void): void {
  if (!speakingSupported() || !text.trim()) {
    onDone();
    return;
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    onDone();
  };

  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.resume();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-GB";
    // A rejected voice must never cost us the whole utterance — speak unvoiced instead.
    try {
      const voice = pickVoice();
      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      }
    } catch {
      // Keep the default lang and carry on.
    }
    utterance.rate = 1;
    utterance.pitch = 0.9;
    utterance.volume = 1;
    utterance.onend = finish;
    utterance.onerror = finish;

    window.speechSynthesis.speak(utterance);

    // Safety net: if the utterance never starts (blocked, or no voice engine),
    // release the UI instead of sitting on "speaking" forever.
    let started = false;
    utterance.onstart = () => {
      started = true;
    };
    setTimeout(() => {
      if (!started && !window.speechSynthesis.speaking) finish();
    }, 1800);
  } catch {
    finish();
  }
}

export function stopSpeaking() {
  if (!speakingSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
