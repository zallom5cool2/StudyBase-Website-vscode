import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";

const kind = z.enum(["break", "summer"]);

export const breaks = {
  list: base.handler(() =>
    db.select().from(schema.breaks).orderBy(asc(schema.breaks.startDate)),
  ),

  create: base
    .input(
      z.object({
        name: z.string().min(1),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        kind: kind.default("break"),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db.insert(schema.breaks).values(input).returning();
      return row;
    }),

  update: base
    .input(
      z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        startDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
        endDate: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/)
          .optional(),
        kind: kind.optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.breaks)
        .set(rest)
        .where(eq(schema.breaks.id, id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      await db.delete(schema.breaks).where(eq(schema.breaks.id, input.id));
      return { id: input.id };
    }),
};
