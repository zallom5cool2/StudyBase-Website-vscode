import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

export const subjects = {
  list: base.handler(() =>
    db
      .select()
      .from(schema.subjects)
      .orderBy(asc(schema.subjects.orderIndex), asc(schema.subjects.id)),
  ),

  create: base
    .input(
      z.object({
        name: z.string().min(1),
        color: z.string().default("#8CE8FF"),
        teacher: z.string().nullish(),
        level: z.enum(["perfect", "high", "mid", "low"]).nullish(),
        orderIndex: z.number().default(0),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.subjects)
        .values({
          name: input.name,
          color: input.color,
          teacher: input.teacher ?? null,
          level: input.level ?? null,
          orderIndex: input.orderIndex,
        })
        .returning();
      return row;
    }),

  update: base
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        color: z.string().optional(),
        teacher: z.string().nullish(),
        level: z.enum(["perfect", "high", "mid", "low"]).nullable().optional(),
        orderIndex: z.number().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.subjects)
        .set(rest)
        .where(eq(schema.subjects.id, id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.subjects).where(eq(schema.subjects.id, input.id));
      await db
        .update(schema.tasks)
        .set({ subjectId: null })
        .where(eq(schema.tasks.subjectId, input.id));
      await db
        .update(schema.exams)
        .set({ subjectId: null })
        .where(eq(schema.exams.subjectId, input.id));
      return { id: input.id };
    }),
};
