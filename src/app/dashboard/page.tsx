import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth-server";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import { RolePicker } from "@/components/dashboard/RolePicker";
import { LogoutButton } from "@/components/auth/LogoutButton";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Dashboard",
  description: descriptions.dashboard,
  path: "/dashboard",
  index: false,
});

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect(signInRedirectPath("/dashboard"));

  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) redirect("/");

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-tf-muted">
          Signed in as <span className="font-mono text-tf-text">{user.walletAddress}</span>
        </p>
      </div>
      <RolePicker currentRole={user.role} />
      <div className="flex gap-3 text-sm">
        <Link href="/tester/feed" className="text-tf-accent hover:underline">
          Tester feed
        </Link>
        <Link href="/brand/dashboard" className="text-tf-accent hover:underline">
          Brand dashboard
        </Link>
      </div>
      <LogoutButton />
    </div>
  );
}