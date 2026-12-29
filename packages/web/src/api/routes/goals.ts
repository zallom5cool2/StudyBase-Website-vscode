import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

export const goals = {
  list: base.handler(() =>
    db
      .select()
      .from(schema.goals)
      .orderBy(asc(schema.goals.month), asc(schema.goals.id)),
  ),

  create: base
    .input(
      z.object({
        month: z.string().regex(/^\d{4}-\d{2}$/),
        title: z.string().min(1),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db.insert(schema.goals).values(input).returning();
      return row;
    }),

  toggle: base
    .input(z.object({ id: z.number(), completed: z.boolean() }))
    .handler(async ({ input }) => {
      const [row] = await db
        .update(schema.goals)
        .set({ completed: input.completed })
        .where(eq(schema.goals.id, input.id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.goals).where(eq(schema.goals.id, input.id));
      return { id: input.id };
    }),
};
