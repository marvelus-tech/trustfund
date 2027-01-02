import { notFound, redirect } from "next/navigation";

import { DesktopRecordingGate } from "@/components/tester/DesktopRecordingGate";
import { isStudyJoinableForTesters } from "@/lib/study-open-for-testers";
import { RecordingSession } from "@/components/tester/RecordingSession";
import { getSession, roleCanAccessTester } from "@/lib/auth-server";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import type { studyTaskSchema } from "@/lib/study-schema";
import type { z } from "zod";
import { descriptions, pageMeta } from "@/lib/seo";

type PageProps = {
  params: Promise<{ studyId: string }>;
  searchParams: Promise<{ submission?: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { studyId } = await params;
  return pageMeta({
    title: "Record session",
    description: descriptions.record,
    path: `/tester/feed/${studyId}/record`,
    index: false,
  });
}

export default async function TesterFeedRecordPage({
  params,
  searchParams,
}: PageProps) {
  const session = await getSession();
  if (!session || !roleCanAccessTester(session.role)) {
    const { studyId } = await params;
    redirect(signInRedirectPath(`/tester/feed/${studyId}/record`));
  }

  const { studyId } = await params;
  const { submission: submissionId } = await searchParams;
  if (!submissionId) {
    redirect(`/tester/feed/${studyId}`);
  }

  const study = await prisma.study.findUnique({ where: { id: studyId } });
  if (!study || !isStudyJoinableForTesters(study.status)) {
    notFound();
  }

  const submission = await prisma.submission.findFirst({
    where: {
      id: submissionId,
      studyId,
      testerId: session.sub,
      status: "PENDING",
    },
  });
  if (!submission) {
    notFound();
  }

  const tasks = study.tasks as z.infer<typeof studyTaskSchema>[];

  return (
    <DesktopRecordingGate>
      <RecordingSession
        studyId={studyId}
        submissionId={submission.id}
        title={study.title}
        prototypeUrl={study.prototypeUrl}
        tasks={tasks}
        minDurationSeconds={study.minDurationSeconds}
        payoutUsdc={study.payoutUsdcPerTester.toString()}
      />
    </DesktopRecordingGate>
  );
}