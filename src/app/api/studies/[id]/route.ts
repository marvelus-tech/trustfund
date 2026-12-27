import { StudyStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { requireBrandUser } from "@/lib/brand-auth";
import { prisma } from "@/lib/db";
import { getPublicEnv, getServerEnv } from "@/lib/env";
import { hexToChainStudyId } from "@/lib/chain-study-id";
import {
  findStudyPda,
  findStudyVaultAta,
  getTrustfundProgramId,
} from "@/lib/trustfund/pdas";
import { PublicKey } from "@solana/web3.js";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const study = await prisma.study.findFirst({
    where: { id, brandId: auth.user!.id },
  });

  if (!study) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const serverEnv = getServerEnv();
  const publicEnv = getPublicEnv();
  const programId = getTrustfundProgramId(serverEnv.TRUSTFUND_PROGRAM_ID);
  const brandPk = new PublicKey(auth.user!.walletAddress);
  const mintPk = new PublicKey(serverEnv.USDC_MINT);
  const chainStudyId = hexToChainStudyId(study.chainStudyId);
  const [studyPda] = findStudyPda(programId, brandPk, chainStudyId);
  const vaultAta = findStudyVaultAta(mintPk, studyPda);

  return NextResponse.json({
    study,
    funding: {
      requiredDepositUsdc: study.requiredDepositUsdc.toString(),
      platformFeeBps: serverEnv.PLATFORM_FEE_BPS,
      platformFeeOn: "payout",
      usdcMint: publicEnv.NEXT_PUBLIC_USDC_MINT,
      programId: publicEnv.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID,
      studyPda: studyPda.toBase58(),
      vaultAta: vaultAta.toBase58(),
      chainStudyId: study.chainStudyId,
    },
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const auth = await requireBrandUser();
  if (auth.error) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const study = await prisma.study.findFirst({
    where: { id, brandId: auth.user!.id },
    include: { _count: { select: { submissions: true, payments: true } } },
  });

  if (!study) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (study.status !== StudyStatus.DRAFT) {
    return NextResponse.json(
      { error: "Only draft studies can be deleted", status: study.status },
      { status: 409 },
    );
  }

  if (study._count.submissions > 0 || study._count.payments > 0) {
    return NextResponse.json(
      { error: "Study has related records and cannot be deleted" },
      { status: 409 },
    );
  }

  if (study.fundedAmountUsdc != null || study.depositTxSignature || study.createTxSignature) {
    return NextResponse.json(
      { error: "Study has on-chain activity and cannot be deleted" },
      { status: 409 },
    );
  }

  await prisma.study.delete({ where: { id: study.id } });

  return NextResponse.json({ deleted: true, id: study.id });
}