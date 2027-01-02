import Link from "next/link";

import { SignInPanel } from "@/components/auth/SignInPanel";
import { WalletConnectReassurance } from "@/components/wallet/WalletSignReassurance";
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
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 py-8">
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-2xl font-semibold text-tf-ink">Sign in with your wallet</h1>
        <p className="text-sm text-pretty text-tf-muted">
          Connect Phantom or Solflare, then approve one short sign-in message.
        </p>
        <WalletConnectReassurance className="pt-1" />
      </div>
      <SignInPanel nextPath={next} />
      <p className="text-center text-sm text-tf-muted sm:text-left">
        <Link href="/" className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
          Back to home
        </Link>
      </p>
    </div>
  );
}