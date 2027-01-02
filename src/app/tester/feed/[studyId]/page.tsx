import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { StudyCardCover } from "@/components/studies/StudyCardCover";
import { CopyStudyLinkButton } from "@/components/tester/CopyStudyLinkButton";
import { DesktopRecordingGate } from "@/components/tester/DesktopRecordingGate";
import { StartTestButton } from "@/components/tester/StartTestButton";
import { resolveStudyCover } from "@/lib/study-card-cover";
import {
  isStudyJoinableForTesters,
  studyHasOpenSlots,
} from "@/lib/study-open-for-testers";
import { getSession, roleCanAccessTester } from "@/lib/auth-server";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import { studyCategoryLabel } from "@/lib/study-categories";
import type { studyTaskSchema } from "@/lib/study-schema";
import { fetchVaultUsdcBalance } from "@/lib/vault-balance";
import { explorerAccountUrl } from "@/lib/explorer";
import type { z } from "zod";
import { descriptions, pageMeta } from "@/lib/seo";

type PageProps = { params: Promise<{ studyId: string }> };

const requirements = [
  "Desktop browser with screen share and microphone permissions.",
  "Think aloud during tasks; silent sessions may be rejected.",
  "Keep the prototype tab visible while recording.",
  "Upload must finish before you close this tab.",
] as const;

export async function generateMetadata({ params }: PageProps) {
  const { studyId } = await params;
  const study = await prisma.study.findUnique({
    where: { id: studyId },
    select: { title: true },
  });
  return pageMeta({
    title: study?.title ?? "Study",
    description: descriptions.studyDetail,
    path: `/tester/feed/${studyId}`,
    index: false,
  });
}

export default async function TesterFeedStudyPage({ params }: PageProps) {
  const { studyId } = await params;
  const session = await getSession();
  if (!session || !roleCanAccessTester(session.role)) {
    redirect(signInRedirectPath(`/tester/feed/${studyId}`));
  }

  const study = await prisma.study.findUnique({ where: { id: studyId } });
  if (
    !study ||
    !isStudyJoinableForTesters(study.status) ||
    !studyHasOpenSlots(study.slotsFilled, study.totalSlots)
  ) {
    notFound();
  }

  const brand = await prisma.user.findUnique({
    where: { id: study.brandId },
    select: { walletAddress: true, displayName: true, profileImageKey: true },
  });
  const wallet = brand?.walletAddress ?? "";
  const pseudonym =
    brand?.displayName ?? `Brand${wallet.slice(0, 4)}…${wallet.slice(-4)}`;

  const existing = await prisma.submission.findUnique({
    where: {
      studyId_testerId: { studyId, testerId: session.sub },
    },
  });

  const tasks = study.tasks as z.infer<typeof studyTaskSchema>[];
  const slotsLeft = study.totalSlots - study.slotsFilled;
  const vaultBalance =
    (await fetchVaultUsdcBalance(study.vaultAta)) ??
  study.fundedAmountUsdc?.toString() ??
  null;

  let prototypeHost = study.prototypeUrl;
  try {
    prototypeHost = new URL(study.prototypeUrl).hostname;
  } catch {
    /* keep raw */
  }

  const cover = resolveStudyCover({
    studyId: study.id,
    coverImageKey: study.coverImageKey,
    brandProfileImageKey: brand?.profileImageKey,
    displayName: brand?.displayName,
    prototypeUrl: study.prototypeUrl,
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/tester/feed" className="text-sm text-tf-muted hover:text-tf-accent">
        ← Back to feed
      </Link>

      <header className="tf-card-elevated space-y-4 overflow-hidden rounded-sm">
        <StudyCardCover
          href={`/tester/feed/${studyId}`}
          title={study.title}
          kind={cover.kind}
          imageUrl={cover.imageUrl}
          projectName={pseudonym}
        />
        <div className="flex flex-wrap items-center gap-2 px-4 pt-2">
          <span className="tf-chip">{studyCategoryLabel(study.category)}</span>
          <span className="text-xs text-tf-muted">Brand: {pseudonym}</span>
        </div>
        <div className="px-4">
          <h1 className="text-2xl font-medium tracking-tight text-tf-text">{study.title}</h1>
          {study.description ? (
            <p className="text-sm text-tf-muted">{study.description}</p>
          ) : null}
        </div>
        <dl className="grid gap-3 px-4 sm:grid-cols-3">
          <div className="tf-card-inset">
            <dt className="text-xs text-tf-muted">Payout on approval</dt>
            <dd className="mt-1 text-lg font-medium tabular-nums">
              {study.payoutUsdcPerTester.toString()} USDC
            </dd>
          </div>
          <div className="tf-card-inset">
            <dt className="text-xs text-tf-muted">Duration</dt>
            <dd className="mt-1 text-lg font-medium">~{study.estimatedMinutes} min</dd>
          </div>
          <div className="tf-card-inset">
            <dt className="text-xs text-tf-muted">Slots left</dt>
            <dd className="mt-1 text-lg font-medium">
              {slotsLeft} / {study.totalSlots}
            </dd>
          </div>
        </dl>
        <div className="mx-4 rounded-sm border border-tf-border bg-tf-subtle px-3 py-2 text-sm">
          <span className="text-tf-muted">Prototype: </span>
          <a
            href={study.prototypeUrl}
            className="font-mono text-tf-link hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            {prototypeHost}
          </a>
        </div>
        {vaultBalance ? (
          <p className="px-4 text-sm text-tf-muted">
            Vault balance:{" "}
            <strong className="text-tf-text">{vaultBalance} USDC</strong>
            {study.vaultAta ? (
              <>
                {" "}
                ·{" "}
                <a
                  href={explorerAccountUrl(study.vaultAta)}
                  className="text-tf-link hover:underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  View vault on explorer
                </a>
              </>
            ) : (
              <span> (devnet study record)</span>
            )}
          </p>
        ) : (
          <p className="px-4 text-sm text-tf-muted">
            Vault balance appears here after the brand funds this study on devnet.
          </p>
        )}
        <div className="px-4 pb-4">
          <CopyStudyLinkButton />
        </div>
      </header>

      <section className="tf-card space-y-3">
        <h2 className="font-medium">Tasks</h2>
        <ol className="list-decimal space-y-3 pl-5 text-sm">
          {tasks.map((t) => (
            <li key={t.id}>
              <p className="font-medium text-tf-text">{t.title}</p>
              <p className="text-tf-muted">{t.instructions}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="tf-card space-y-3">
        <h2 className="font-medium">Recording requirements</h2>
        <ul className="list-disc space-y-2 pl-5 text-sm text-tf-muted">
          {requirements.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>

      {slotsLeft <= 0 ? (
        <p className="text-sm text-tf-muted">This study is full.</p>
      ) : existing?.status === "SUBMITTED" ||
        existing?.status === "APPROVED" ||
        existing?.status === "PAID" ? (
        <p className="text-sm text-tf-muted">You already completed this study.</p>
      ) : (
        <DesktopRecordingGate>
          <StartTestButton
            studyId={studyId}
            existingSubmissionId={
              existing?.status === "PENDING" ? existing.id : null
            }
          />
        </DesktopRecordingGate>
      )}
    </div>
  );
}