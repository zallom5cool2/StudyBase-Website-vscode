import { DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3 } from "./s3";

/** Delete one stored image, ignoring failures so a missing file never breaks a request. */
export async function deleteObject(key: string) {
  await s3
    .send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }))
    .catch(() => undefined);
}

/** Temporary viewable URL for a stored image. Twelve hours, same as the schedule picture. */
export function viewUrl(key: string) {
  return getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }),
    { expiresIn: 60 * 60 * 12 },
  );
}
