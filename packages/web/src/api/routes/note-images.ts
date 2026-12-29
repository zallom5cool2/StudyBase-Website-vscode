import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";
import { s3 } from "../lib/s3";
import { deleteObject, viewUrl } from "../lib/note-images";

export const noteImages = {
  /** Presigned PUT so the browser uploads the picture straight to storage. */
  presign: base
    .input(z.object({ filename: z.string(), contentType: z.string() }))
    .handler(async ({ input }) => {
      const safe = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
      const key = `note-images/${Date.now()}-${safe}`;
      const url = await getSignedUrl(
        s3,
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET,
          Key: key,
          ContentType: input.contentType,
        }),
        { expiresIn: 600 },
      );
      return { url, key };
    }),

  /**
   * Record an uploaded picture. noteId set attaches it to that note;
   * noteId null leaves it loose in the subject's gallery.
   */
  save: base
    .input(
      z.object({
        key: z.string(),
        subjectId: z.number().nullish(),
        noteId: z.number().nullish(),
        caption: z.string().nullish(),
      }),
    )
    .handler(async ({ input }) => {
      const [row] = await db
        .insert(schema.noteImages)
        .values({
          objectKey: input.key,
          subjectId: input.subjectId ?? null,
          noteId: input.noteId ?? null,
          caption: input.caption?.trim() ? input.caption.trim() : null,
        })
        .returning();
      return { ...row, url: await viewUrl(row.objectKey) };
    }),

  /** Every archived picture with a viewable URL, oldest first. */
  list: base.handler(async () => {
    const rows = await db
      .select()
      .from(schema.noteImages)
      .orderBy(asc(schema.noteImages.id));
    return Promise.all(
      rows.map(async (row) => ({ ...row, url: await viewUrl(row.objectKey) })),
    );
  }),

  remove: base
    .input(z.object({ id: z.number() }))
    .handler(async ({ input }) => {
      const [row] = await db
        .select()
        .from(schema.noteImages)
        .where(eq(schema.noteImages.id, input.id));
      if (row) await deleteObject(row.objectKey);
      await db
        .delete(schema.noteImages)
        .where(eq(schema.noteImages.id, input.id));
      return { id: input.id };
    }),
};
