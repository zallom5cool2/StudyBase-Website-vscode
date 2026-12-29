import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

export const wellbeing = {
  list: base.handler(() =>
    db.select().from(schema.wellbeing).orderBy(desc(schema.wellbeing.date)),
  ),

  /** Upsert a day's sleep / study / time-off log. */
  save: base
    .input(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        sleepHours: z.number().min(0).max(24).default(0),
        studyMinutes: z.number().min(0).max(1440).default(0),
        offMinutes: z.number().min(0).max(1440).default(0),
        note: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const existing = await db
        .select()
        .from(schema.wellbeing)
        .where(eq(schema.wellbeing.date, input.date));

      if (existing.length > 0) {
        const [row] = await db
          .update(schema.wellbeing)
          .set({
            sleepHours: input.sleepHours,
            studyMinutes: input.studyMinutes,
            offMinutes: input.offMinutes,
            note: input.note ?? null,
          })
          .where(eq(schema.wellbeing.date, input.date))
          .returning();
        return row;
      }

      const [row] = await db
        .insert(schema.wellbeing)
        .values({
          date: input.date,
          sleepHours: input.sleepHours,
          studyMinutes: input.studyMinutes,
          offMinutes: input.offMinutes,
          note: input.note ?? null,
        })
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.wellbeing).where(eq(schema.wellbeing.id, input.id));
      return { id: input.id };
    }),
};
