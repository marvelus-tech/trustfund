import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { BrowserGate } from "@/components/tester/BrowserGate";
import { TesterStudyFeed } from "@/components/tester/TesterStudyFeed";
import { getSession, roleCanAccessTester } from "@/lib/auth-server";
import { signInRedirectPath } from "@/lib/sign-in";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Study feed",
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
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Tester feed</h1>
          <p className="text-sm text-tf-muted">
            Active studies open for desktop Chrome recording sessions.
          </p>
        </div>
        <Link href="/tester/submissions" className="text-sm text-tf-accent hover:underline">
          My submissions
        </Link>
      </div>
      <BrowserGate>
        <TesterStudyFeed />
      </BrowserGate>
    </div>
  );
}