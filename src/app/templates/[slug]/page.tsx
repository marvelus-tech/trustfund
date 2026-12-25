import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { STUDY_TEMPLATE_SCRIPTS } from "@/lib/study-planner/template-scripts";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return STUDY_TEMPLATE_SCRIPTS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = STUDY_TEMPLATE_SCRIPTS.find((t) => t.slug === slug);
  if (!template) return {};
  return pageMeta({
    title: template.title,
    description: template.description,
    path: `/templates/${slug}`,
  });
}

export default async function TemplateScriptPage({ params }: Props) {
  const { slug } = await params;
  const template = STUDY_TEMPLATE_SCRIPTS.find((t) => t.slug === slug);
  if (!template) notFound();

  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <LedgerFrame className="max-w-3xl space-y-6 py-8">
        <header className="space-y-3">
          <h1 className="ledger-display-h1">{template.title}</h1>
          <p className="text-lg text-tf-ink-2">{template.description}</p>
        </header>
        <pre className="ledger-waitlist-card whitespace-pre-wrap p-5 text-sm text-tf-ink">{template.script}</pre>
        <p className="text-sm text-tf-ink-2">
          Audit wording in the{" "}
          <Link href="/tools/study-planner" className="text-tf-accent-dim hover:underline focus-tf">
            study planner
          </Link>{" "}
          or scope a full study before you{" "}
          <Link href="/?segment=brand#waitlist" className="text-tf-accent-dim hover:underline focus-tf">
            join the brand waitlist
          </Link>
          .
        </p>
      </LedgerFrame>
    </div>
  );
}