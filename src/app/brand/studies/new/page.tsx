import Link from "next/link";
import { redirect } from "next/navigation";

import { StudyCreateForm } from "@/components/brand/StudyCreateForm";
import { requireBrandUser } from "@/lib/brand-auth";
import { signInRedirectPath } from "@/lib/sign-in";
import { descriptions, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "New study",
  description: descriptions.newStudy,
  path: "/brand/studies/new",
  index: false,
});

export default async function NewStudyPage() {
  const auth = await requireBrandUser();
  if (auth.error) {
    redirect(signInRedirectPath("/brand/studies/new"));
  }

  return (
    <div className="space-y-4">
      <Link href="/brand/dashboard" className="text-sm text-tf-muted hover:text-tf-accent">
        ← Back to dashboard
      </Link>
      <StudyCreateForm />
    </div>
  );
}