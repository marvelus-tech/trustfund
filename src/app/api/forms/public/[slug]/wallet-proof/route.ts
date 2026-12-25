import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import {
  buildWalletProofMessage,
  newWalletProofNonce,
  verifyWalletProofSubmission,
} from "@/lib/forms/wallet-proof";
import { hashResumeToken } from "@/lib/forms/tokens";
import { assertWalletAddress } from "@/lib/solana";

type RouteCtx = { params: Promise<{ slug: string }> };

export async function POST(request: Request, ctx: RouteCtx) {
  const { slug } = await ctx.params;

  let body: {
    resumeToken?: string;
    action?: "issue" | "verify";
    wallet?: string;
    message?: string;
    signature?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.resumeToken) {
    return NextResponse.json({ error: "Missing resume token" }, { status: 400 });
  }

  const submission = await prisma.formSubmission.findFirst({
    where: { resumeTokenHash: hashResumeToken(body.resumeToken) },
    include: { form: true },
  });

  if (!submission || submission.form.slug !== slug) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const action = body.action ?? "issue";

  if (action === "issue") {
    const { nonce, expiresAt, issuedAt } = newWalletProofNonce();
    await prisma.formWalletProofNonce.upsert({
      where: { submissionId: submission.id },
      create: {
        formId: submission.formId,
        submissionId: submission.id,
        nonce,
        expiresAt,
      },
      update: {
        nonce,
        expiresAt,
        used: false,
      },
    });

    const wallet =
      typeof body.wallet === "string"
        ? assertWalletAddress(body.wallet)
        : "11111111111111111111111111111111";

    const message = buildWalletProofMessage(
      wallet,
      nonce,
      submission.formId,
      submission.id,
      issuedAt,
    );

    return NextResponse.json({ nonce, issuedAt, message, expiresAt: expiresAt.toISOString() });
  }

  const wallet = typeof body.wallet === "string" ? body.wallet : "";
  const message = typeof body.message === "string" ? body.message : "";
  const signature = typeof body.signature === "string" ? body.signature : "";

  const nonceRow = await prisma.formWalletProofNonce.findUnique({
    where: { submissionId: submission.id },
  });
  if (!nonceRow || nonceRow.used || nonceRow.expiresAt < new Date()) {
    return NextResponse.json({ error: "Nonce expired" }, { status: 400 });
  }

  const proof = verifyWalletProofSubmission({
    wallet,
    message,
    signature,
    expectedFormId: submission.formId,
    expectedSubmissionId: submission.id,
    expectedNonce: nonceRow.nonce,
  });
  if (!proof) {
    return NextResponse.json({ error: "Verification failed" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.formWalletProofNonce.update({
      where: { id: nonceRow.id },
      data: { used: true },
    }),
    prisma.formSubmission.update({
      where: { id: submission.id },
      data: { walletProof: proof },
    }),
  ]);

  return NextResponse.json({ ok: true, proof });
}