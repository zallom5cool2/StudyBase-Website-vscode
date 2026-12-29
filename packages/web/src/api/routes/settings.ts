import { eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

const PIN_KEY = "pin";
const DEFAULT_PIN = "2468";

async function readPin() {
  const [row] = await db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, PIN_KEY));
  return row?.value ?? DEFAULT_PIN;
}

export const settings = {
  /** Never returns the PIN itself — only whether the stored one matches. */
  check: base
    .input(z.object({ pin: z.string() }))
    .handler(async ({ input }) => {
      const pin = await readPin();
      return { ok: input.pin === pin };
    }),

  setPin: base
    .input(
      z.object({
        current: z.string(),
        next: z.string().regex(/^\d{4}$/),
      }),
    )
    .handler(async ({ input }) => {
      const pin = await readPin();
      if (input.current !== pin) return { ok: false as const };
      await db
        .insert(schema.settings)
        .values({ key: PIN_KEY, value: input.next })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: input.next },
        });
      return { ok: true as const };
    }),
};
