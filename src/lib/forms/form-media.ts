import { createHmac, timingSafeEqual } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

import { getServerEnv, hasSupabaseStorageConfig } from "@/lib/env";

const LOCAL_ROOT = path.join(process.cwd(), ".uploads", "form-media");

export const FORM_MEDIA_MIME_ALLOW = new Set([
  "audio/webm",
  "video/webm",
  "audio/ogg",
  "video/ogg",
]);

export const FORM_MEDIA_MAX_BYTES = 25 * 1024 * 1024;

type UploadTokenPayload = {
  submissionId: string;
  blockKey: string;
  exp: number;
};

function secret() {
  return getServerEnv().AUTH_SECRET;
}

export function formMediaObjectKey(submissionId: string, blockKey: string): string {
  return `form-media/${submissionId}/${blockKey}.webm`;
}

export function signFormMediaUploadToken(payload: UploadTokenPayload): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

export function verifyFormMediaUploadToken(
  token: string,
  submissionId: string,
  blockKey: string,
): boolean {
  const [body, sig] = token.split(".");
  if (!body || !sig) return false;
  const expected = createHmac("sha256", secret()).update(body).digest("base64url");
  try {
    if (!timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
  } catch {
    return false;
  }
  let payload: UploadTokenPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString()) as UploadTokenPayload;
  } catch {
    return false;
  }
  return (
    payload.submissionId === submissionId &&
    payload.blockKey === blockKey &&
    payload.exp >= Date.now()
  );
}

export function createFormMediaUploadToken(submissionId: string, blockKey: string): string {
  return signFormMediaUploadToken({
    submissionId,
    blockKey,
    exp: Date.now() + 3600_000,
  });
}

export async function writeFormMediaLocal(
  storageKey: string,
  data: Buffer,
): Promise<void> {
  const relative = storageKey.replace(/^form-media\//, "");
  const filePath = path.join(LOCAL_ROOT, relative);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, data);
}

async function supabaseSignedReadUrl(objectKey: string): Promise<string> {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "recordings";
  if (!url || !key) throw new Error("Supabase not configured");
  const res = await fetch(`${url}/storage/v1/object/sign/${bucket}/${objectKey}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ expiresIn: 900 }),
  });
  if (!res.ok) throw new Error(await res.text());
  const json = (await res.json()) as { signedURL: string };
  return `${url}/storage/v1${json.signedURL}`;
}

export async function createFormMediaPlaybackUrl(
  storageKey: string,
  appUrl: string,
): Promise<string> {
  if (hasSupabaseStorageConfig()) {
    try {
      return await supabaseSignedReadUrl(storageKey);
    } catch {
      // fall through
    }
  }
  const token = signFormMediaUploadToken({
    submissionId: storageKey.split("/")[1] ?? "",
    blockKey: "playback",
    exp: Date.now() + 900_000,
  });
  return `${appUrl}/api/forms/media/playback?key=${encodeURIComponent(storageKey)}&token=${encodeURIComponent(token)}`;
}