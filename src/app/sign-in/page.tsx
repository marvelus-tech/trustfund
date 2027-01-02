import Link from "next/link";

import { SignInPanel } from "@/components/auth/SignInPanel";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Sign in",
  description: descriptions.dashboard,
  path: "/sign-in",
  index: false,
});

type PageProps = {
  searchParams: Promise<{ next?: string }>;
};

export default async function SignInPage({ searchParams }: PageProps) {
  const { next } = await searchParams;

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center bg-tf-paper px-6 py-10 sm:py-14">
      <div className="tf-panel-outer w-full p-2.5">
        <SignInPanel nextPath={next} />
      </div>
      <p className="mt-8 text-center text-sm text-tf-muted">
        <Link href="/" className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
          Back to home
        </Link>
      </p>
    </div>
  );
}