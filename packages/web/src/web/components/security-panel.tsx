import { Lock } from "lucide-react";
import { useState } from "react";
import { client } from "../lib/api";
import { lockNow } from "./pin-gate";
import {
  FieldLabel,
  Panel,
  PixelButton,
  SectionTitle,
  TextInput,
} from "./ui/kit";

export function SecurityPanel() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setMsg(null);
    if (!/^\d{4}$/.test(next)) {
      setMsg("New PIN must be exactly 4 digits.");
      return;
    }
    setBusy(true);
    try {
      const res = await client.settings.setPin({ current, next });
      if (res.ok) {
        setMsg("PIN changed.");
        setCurrent("");
        setNext("");
        setOpen(false);
      } else {
        setMsg("Current PIN is wrong.");
      }
    } catch {
      setMsg("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel>
      <SectionTitle icon={<Lock size={13} strokeWidth={2.4} />}>
        Lock
      </SectionTitle>

      <div className="flex flex-wrap gap-2">
        <PixelButton onClick={lockNow}>Lock now</PixelButton>
        <PixelButton variant="ghost" onClick={() => setOpen((o) => !o)}>
          Change PIN
        </PixelButton>
      </div>

      {open ? (
        <div className="block-inset mt-3 space-y-3 p-3">
          <div>
            <FieldLabel>Current PIN</FieldLabel>
            <TextInput
              inputMode="numeric"
              maxLength={4}
              value={current}
              onChange={(e) =>
                setCurrent(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="••••"
            />
          </div>
          <div>
            <FieldLabel>New PIN (4 digits)</FieldLabel>
            <TextInput
              inputMode="numeric"
              maxLength={4}
              value={next}
              onChange={(e) =>
                setNext(e.target.value.replace(/\D/g, "").slice(0, 4))
              }
              placeholder="••••"
            />
          </div>
          <PixelButton onClick={() => void save()} disabled={busy}>
            Save PIN
          </PixelButton>
        </div>
      ) : null}

      {msg ? (
        <p className="mt-2.5 text-[12px] text-fgmuted">{msg}</p>
      ) : (
        <p className="mt-2.5 text-[12px] text-fgmuted">
          Locking asks for the PIN next time this device opens the site.
        </p>
      )}
    </Panel>
  );
}
