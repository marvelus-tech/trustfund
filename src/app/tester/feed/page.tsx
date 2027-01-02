import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { StudyAccountNav } from "@/components/studies/StudyAccountNav";
import { StudyListLayout } from "@/components/studies/StudyListLayout";
import { TesterStudyFeed } from "@/components/tester/TesterStudyFeed";
import { getSession, roleCanAccessTester } from "@/lib/auth-server";
import { signInRedirectPath } from "@/lib/sign-in";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Available studies",
  description: descriptions.feed,
  path: "/tester/feed",
  index: false,
});

export default async function TesterFeedPage() {
  const session = await getSession();
  if (!session || !roleCanAccessTester(session.role)) {
    redirect(signInRedirectPath("/tester/feed"));
  }

  return (
    <StudyListLayout>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-3xl font-medium tracking-tight sm:text-[44px] sm:leading-tight">
          Available studies
        </h1>
      </div>
      <StudyAccountNav role={session.role} />
      <Suspense fallback={<p className="text-sm text-tf-muted">Loading…</p>}>
        <TesterStudyFeed />
      </Suspense>
    </StudyListLayout>
  );
}