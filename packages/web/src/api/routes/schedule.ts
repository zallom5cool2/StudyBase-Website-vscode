import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { base } from "../__core/app";
import { db } from "../database";
import * as schema from "../database/schema";
import { s3 } from "../lib/s3";

/** Settings row that holds the object key of the single schedule image. */
const SCHEDULE_KEY = "schedule_image";

async function readKey() {
  const [row] = await db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, SCHEDULE_KEY));
  return row?.value ?? null;
}

export const schedule = {
  /** Presigned PUT so the browser uploads straight to storage. */
  presign: base
    .input(z.object({ filename: z.string(), contentType: z.string() }))
    .handler(async ({ input }) => {
      const safe = input.filename.replace(/[^a-zA-Z0-9._-]/g, "-");
      const key = `schedule/${Date.now()}-${safe}`;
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

  /** Save the uploaded key as the current schedule, deleting the old file. */
  save: base
    .input(z.object({ key: z.string() }))
    .handler(async ({ input }) => {
      const previous = await readKey();
      await db
        .insert(schema.settings)
        .values({ key: SCHEDULE_KEY, value: input.key })
        .onConflictDoUpdate({
          target: schema.settings.key,
          set: { value: input.key },
        });
      if (previous && previous !== input.key) {
        await s3
          .send(
            new DeleteObjectCommand({
              Bucket: process.env.S3_BUCKET,
              Key: previous,
            }),
          )
          .catch(() => undefined);
      }
      return { ok: true as const };
    }),

  /** Current schedule image as a temporary viewable URL, or null. */
  get: base.handler(async () => {
    const key = await readKey();
    if (!key) return { url: null as string | null };
    const url = await getSignedUrl(
      s3,
      new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }),
      { expiresIn: 60 * 60 * 12 },
    );
    return { url };
  }),

  /** Remove the schedule image entirely. */
  clear: base.handler(async () => {
    const key = await readKey();
    if (key) {
      await s3
        .send(
          new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }),
        )
        .catch(() => undefined);
    }
    await db
      .delete(schema.settings)
      .where(eq(schema.settings.key, SCHEDULE_KEY));
    return { ok: true as const };
  }),
};
