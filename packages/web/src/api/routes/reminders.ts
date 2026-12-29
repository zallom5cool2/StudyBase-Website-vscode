import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

export const reminders = {
  list: base.handler(() =>
    db
      .select()
      .from(schema.reminders)
      .orderBy(asc(schema.reminders.done), asc(schema.reminders.id)),
  ),

  create: base
    .input(z.object({ text: z.string().min(1) }))
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.reminders)
        .values({ text: input.text })
        .returning();
      return row;
    }),

  update: base
    .input(
      z.object({
        id: z.number(),
        text: z.string().min(1).optional(),
        done: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.reminders)
        .set(rest)
        .where(eq(schema.reminders.id, id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.reminders).where(eq(schema.reminders.id, input.id));
      return { id: input.id };
    }),
};
