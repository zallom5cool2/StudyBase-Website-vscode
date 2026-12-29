import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

export const exams = {
  list: base.handler(() =>
    db.select().from(schema.exams).orderBy(asc(schema.exams.date)),
  ),

  create: base
    .input(
      z.object({
        title: z.string().min(1),
        subjectId: z.number().nullish(),
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        time: z.string().nullish(),
        notes: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.exams)
        .values({
          title: input.title,
          subjectId: input.subjectId ?? null,
          date: input.date,
          time: input.time ?? null,
          notes: input.notes ?? null,
        })
        .returning();
      return row;
    }),

  update: base
    .input(
      z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        subjectId: z.number().nullish(),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
        time: z.string().nullish(),
        notes: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.exams)
        .set(rest)
        .where(eq(schema.exams.id, id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.exams).where(eq(schema.exams.id, input.id));
      return { id: input.id };
    }),
};
