import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { TemplateScriptView } from "@/components/templates/TemplateScriptView";
import { getTemplatePageContent } from "@/lib/study-planner/template-page-content";
import { templatePageJsonLd } from "@/lib/study-planner/template-json-ld";
import { STUDY_TEMPLATE_SCRIPTS } from "@/lib/study-planner/template-scripts";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return STUDY_TEMPLATE_SCRIPTS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = getTemplatePageContent(slug);
  if (!template) return {};
  return pageMeta({
    title: template.seoTitle,
    description: template.metaDescription,
    path: `/templates/${slug}`,
    absoluteTitle: true,
  });
}

export default async function TemplateScriptPage({ params }: Props) {
  const { slug } = await params;
  const content = getTemplatePageContent(slug);
  if (!content) notFound();

  return (
    <div className="prelaunch-ledger -mx-0 pb-10">
      <JsonLd data={templatePageJsonLd(content)} />
      <LedgerFrame className="max-w-[72rem] py-8 md:py-10">
        <TemplateScriptView content={content} />
      </LedgerFrame>
    </div>
  );
}