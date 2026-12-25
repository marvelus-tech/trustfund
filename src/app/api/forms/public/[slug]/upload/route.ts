import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import {
  FORM_MEDIA_MAX_BYTES,
  FORM_MEDIA_MIME_ALLOW,
  createFormMediaUploadToken,
  formMediaObjectKey,
  verifyFormMediaUploadToken,
  writeFormMediaLocal,
} from "@/lib/forms/form-media";
import { hashResumeToken } from "@/lib/forms/tokens";
import { hasSupabaseStorageConfig } from "@/lib/env";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;
  const { searchParams } = new URL(request.url);
  const uploadToken = searchParams.get("token");

  if (uploadToken) {
    return handleBinaryUpload(request, ctx, uploadToken);
  }

  let body: {
    resumeToken?: string;
    blockKey?: string;
    mimeType?: string;
    size?: number;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.resumeToken || !body.blockKey) {
    return NextResponse.json({ error: "resumeToken and blockKey required" }, { status: 400 });
  }

  const mimeType = body.mimeType ?? "video/webm";
  if (!FORM_MEDIA_MIME_ALLOW.has(mimeType)) {
    return NextResponse.json({ error: "MIME type not allowed" }, { status: 400 });
  }
  if (typeof body.size === "number" && body.size > FORM_MEDIA_MAX_BYTES) {
    return NextResponse.json({ error: "File too large" }, { status: 400 });
  }

  const submission = await prisma.formSubmission.findFirst({
    where: { resumeTokenHash: hashResumeToken(body.resumeToken) },
    include: { form: true },
  });
  if (!submission || submission.form.slug !== slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const token = createFormMediaUploadToken(submission.id, body.blockKey);
  const uploadUrl = new URL(request.url);
  uploadUrl.searchParams.set("token", token);

  return NextResponse.json({
    uploadUrl: uploadUrl.toString(),
    storageKey: formMediaObjectKey(submission.id, body.blockKey),
    token,
  });
}

async function handleBinaryUpload(request: Request, ctx: RouteCtx, token: string) {
  const { slug } = await ctx.params;
  let payload: { submissionId: string; blockKey: string };
  try {
    const body = Buffer.from(token.split(".")[0]!, "base64url").toString();
    payload = JSON.parse(body) as { submissionId: string; blockKey: string };
  } catch {
    return NextResponse.json({ error: "Invalid token" }, { status: 400 });
  }

  if (!verifyFormMediaUploadToken(token, payload.submissionId, payload.blockKey)) {
    return NextResponse.json({ error: "Invalid token" }, { status: 403 });
  }

  const submission = await prisma.formSubmission.findUnique({
    where: { id: payload.submissionId },
    include: { form: true },
  });
  if (!submission || submission.form.slug !== slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data = Buffer.from(await request.arrayBuffer());
  if (data.length > FORM_MEDIA_MAX_BYTES) {
    return NextResponse.json({ error: "File too large" }, { status: 400 });
  }

  const storageKey = formMediaObjectKey(payload.submissionId, payload.blockKey);
  const mimeType = request.headers.get("content-type") ?? "video/webm";

  if (hasSupabaseStorageConfig()) {
    const url = process.env.SUPABASE_URL?.trim();
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "recordings";
    const res = await fetch(`${url}/storage/v1/object/${bucket}/${storageKey}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": mimeType,
        "x-upsert": "true",
      },
      body: data,
    });
    if (!res.ok) {
      await writeFormMediaLocal(storageKey, data);
    }
  } else {
    await writeFormMediaLocal(storageKey, data);
  }

  const existing = await prisma.formMediaAsset.findFirst({
    where: { submissionId: payload.submissionId, blockKey: payload.blockKey },
  });
  const asset = existing
    ? await prisma.formMediaAsset.update({
        where: { id: existing.id },
        data: {
          storageKey,
          mimeType,
          bytes: BigInt(data.length),
          transcriptState: "pending",
        },
      })
    : await prisma.formMediaAsset.create({
        data: {
          submissionId: payload.submissionId,
          blockKey: payload.blockKey,
          kind: "reaction",
          storageKey,
          mimeType,
          bytes: BigInt(data.length),
          transcriptState: "pending",
        },
      });

  return NextResponse.json({
    ok: true,
    assetId: asset.id,
    storageKey,
  });
}