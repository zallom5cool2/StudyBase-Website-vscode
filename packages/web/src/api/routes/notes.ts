import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";
import { deleteObject } from "../lib/note-images";

export const notes = {
  /** The essential Notes page: everything not filed away in Archived Notes. */
  list: base.handler(() =>
    db
      .select()
      .from(schema.notes)
      .where(eq(schema.notes.archived, false))
      .orderBy(desc(schema.notes.pinned), desc(schema.notes.id)),
  ),

  /** Archived Notes page: the notes filed into a subject's folder. */
  listArchived: base.handler(() =>
    db
      .select()
      .from(schema.notes)
      .where(eq(schema.notes.archived, true))
      .orderBy(desc(schema.notes.pinned), desc(schema.notes.id)),
  ),

  create: base
    .input(
      z.object({
        title: z.string().nullish(),
        body: z.string().min(1),
        subjectId: z.number().nullish(),
        archived: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.notes)
        .values({
          title: input.title?.trim() ? input.title.trim() : null,
          body: input.body,
          subjectId: input.subjectId ?? null,
          archived: input.archived ?? false,
        })
        .returning();
      return row;
    }),

  update: base
    .input(
      z.object({
        id: z.number(),
        title: z.string().nullish(),
        body: z.string().min(1).optional(),
        subjectId: z.number().nullish(),
        pinned: z.boolean().optional(),
        archived: z.boolean().optional(),
      }),
    )
    .handler(async ({ input }) => {
      const { id, ...rest } = input;
      const [row] = await db
        .update(schema.notes)
        .set(rest)
        .where(eq(schema.notes.id, id))
        .returning();
      return row;
    }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      // Take the note's attached images with it, files included, so storage
      // does not fill up with pictures nothing links to any more.
      const attached = await db
        .select()
        .from(schema.noteImages)
        .where(eq(schema.noteImages.noteId, input.id));
      await Promise.all(attached.map((img) => deleteObject(img.objectKey)));
      await db
        .delete(schema.noteImages)
        .where(eq(schema.noteImages.noteId, input.id));
      await db.delete(schema.notes).where(eq(schema.notes.id, input.id));
      return { id: input.id };
    }),
};
