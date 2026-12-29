import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

const kind = z.enum(["homework", "assignment", "project", "revision"]);
const priority = z.enum(["low", "normal", "high"]);

export const tasks = {
  /** Everything, ordered by due date — the client slices per view. */
  list: base.handler(() =>
    db
      .select()
      .from(schema.tasks)
      .orderBy(asc(schema.tasks.dueDate), asc(schema.tasks.id)),
  ),

  create: base
    .input(
      z.object({
        title: z.string().min(1),
        subjectId: z.number().nullish(),
        kind: kind.default("homework"),
        dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        tonight: z.boolean().default(false),
        pinned: z.boolean().default(false),
        priority: priority.default("normal"),
        notes: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.tasks)
        .values({
          title: input.title,
          subjectId: input.subjectId ?? null,
          kind: input.kind,
          dueDate: input.dueDate,
          tonight: input.tonight,
          pinned: input.pinned,
          priority: input.priority,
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
        kind: kind.optional(),
        dueDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
        tonight: z.boolean().optional(),
        pinned: z.boolean().optional(),
        completed: z.boolean().optional(),
        priority: priority.optional(),
        notes: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.tasks)
        .set(rest)
        .where(eq(schema.tasks.id, id))
        .returning();
      return row;
    }),

  toggle: base
    .input(z.object({ id: z.number(), completed: z.boolean() }))
    .handler(async ({ input }) => {
      const [row] = await db
        .update(schema.tasks)
        .set({ completed: input.completed })
        .where(eq(schema.tasks.id, input.id))
        .returning();
      return row;
    }),

  /** Pin or unpin a task. Pinned tasks sort to the top of every list. */
  pin: base
    .input(z.object({ id: z.number(), pinned: z.boolean() }))
    .handler(async ({ input }) => {
      const [row] = await db
        .update(schema.tasks)
        .set({ pinned: input.pinned })
        .where(eq(schema.tasks.id, input.id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.tasks).where(eq(schema.tasks.id, input.id));
      return { id: input.id };
    }),
};
