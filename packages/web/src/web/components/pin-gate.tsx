import { Delete, Lock } from "lucide-react";
import { useState, type React } from "react";
import { client } from "../lib/api";
import { PixelButton } from "./ui/kit";

const UNLOCK_KEY = "studybase_unlocked";

export function isUnlocked() {
  return localStorage.getItem(UNLOCK_KEY) === "1";
}

export function lockNow() {
  localStorage.removeItem(UNLOCK_KEY);
  window.location.reload();
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export function PinGate({ children }: { children: React.ReactNode }) {
  const [unlocked, setUnlocked] = useState(isUnlocked);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  if (unlocked) return <>{children}</>;

  async function submit(value: string) {
    setBusy(true);
    setError(false);
    try {
      const res = await client.settings.check({ pin: value });
      if (res.ok) {
        localStorage.setItem(UNLOCK_KEY, "1");
        setUnlocked(true);
      } else {
        setError(true);
        setPin("");
      }
    } catch {
      setError(true);
      setPin("");
    } finally {
      setBusy(false);
    }
  }

  function press(k: string) {
    if (busy) return;
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      setError(false);
      return;
    }
    if (!k) return;
    const next = (pin + k).slice(0, 4);
    setPin(next);
    setError(false);
    if (next.length === 4) void submit(next);
  }

  return (
    <div className="grid min-h-screen place-items-center px-5 py-10">
      <div className="block-panel w-full max-w-[320px] p-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-[3px] border border-ice/45 bg-ice/15 shadow-[inset_1px_1px_0_rgba(207,247,255,.25)]">
          <Lock size={20} strokeWidth={2.4} className="text-ice" />
        </span>
        <h1 className="pixel mt-4 text-[15px] text-icebright uppercase">
          Study Base
        </h1>
        <p className="label-micro mt-2 normal-case">
          {error ? "Wrong PIN. Try again." : "Enter your PIN to continue"}
        </p>

        <div className="mt-5 flex justify-center gap-2.5">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-[2px] border transition-all duration-150"
              style={{
                borderColor: error
                  ? "var(--color-redstone)"
                  : i < pin.length
                    ? "var(--color-ice)"
                    : "rgba(140,232,255,.25)",
                background:
                  i < pin.length
                    ? error
                      ? "var(--color-redstone)"
                      : "var(--color-ice)"
                    : "#080e14",
                boxShadow:
                  i < pin.length && !error
                    ? "0 0 10px var(--color-ice)"
                    : "inset 1px 1px 0 rgba(0,0,0,.6)",
              }}
            />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {KEYS.map((k, i) =>
            k === "" ? (
              <span key={i} />
            ) : (
              <PixelButton
                key={i}
                variant={k === "del" ? "ghost" : "ice"}
                onClick={() => press(k)}
                className="h-12 text-[15px]"
              >
                {k === "del" ? <Delete size={15} strokeWidth={2.4} /> : k}
              </PixelButton>
            ),
          )}
        </div>

      </div>
    </div>
  );
}
