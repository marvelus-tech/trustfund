import { notFound } from "next/navigation";

import { FormRunner } from "@/components/forms/runner/FormRunner";
import { prisma } from "@/lib/db";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { isAgentDiscoverable, parseFormSettings, showViralCtaForForm } from "@/lib/forms/settings";
import { parseFormDraft } from "@/lib/forms/schema";
import { SITE_URL } from "@/lib/site";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ embed?: string }>;
};

export default async function PublicFormPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { embed: embedParam } = await searchParams;
  const embed = embedParam === "1" || embedParam === "true";

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: { publishedVersion: true, study: true },
  });

  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    notFound();
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const settings = parseFormSettings(form.settings);
  const agentJsonUrl = isAgentDiscoverable(form, settings)
    ? `${SITE_URL}/f/${form.slug}/agent.json`
    : null;

  return (
    <div className={`min-h-screen bg-tf-paper ${embed ? "px-2 py-4" : "px-4 py-10"}`}>
      {!embed ? (
        <div className="mx-auto mb-8 max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-tf-ink-3">nTrust Forms</p>
          <h1 className="mt-1 text-xl font-medium text-tf-ink">{form.title}</h1>
        </div>
      ) : null}
      <FormRunner
        slug={slug}
        formTitle={form.title}
        schema={schema}
        layout={schema.layout}
        versionId={form.publishedVersion.id}
        requiresSignIn={form.humanOnly || form.kind === "STUDY"}
        studyRewardUsdc={
          form.kind === "STUDY" && form.study
            ? form.study.payoutUsdcPerTester.toString().replace(/\.?0+$/, "")
            : null
        }
        showViralCta={showViralCtaForForm(form.kind, settings)}
        embed={embed}
        agentJsonUrl={agentJsonUrl}
      />
      {agentJsonUrl ? (
        <script
          type="application/json"
          id="ntrust-form-agent-descriptor"
          dangerouslySetInnerHTML={{ __html: JSON.stringify({ url: agentJsonUrl }) }}
        />
      ) : null}
    </div>
  );
}