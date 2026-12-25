import { notFound } from "next/navigation";

import { FormRunner } from "@/components/forms/runner/FormRunner";
import { prisma } from "@/lib/db";
import { isFormPubliclyRunnable } from "@/lib/forms/api";
import { parseFormDraft } from "@/lib/forms/schema";

type PageProps = { params: Promise<{ slug: string }> };

export default async function PublicFormPage({ params }: PageProps) {
  const { slug } = await params;

  const form = await prisma.form.findFirst({
    where: { slug, deletedAt: null },
    include: { publishedVersion: true, study: true },
  });

  if (!form?.publishedVersion || !isFormPubliclyRunnable(form.status)) {
    notFound();
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);

  return (
    <div className="min-h-screen bg-tf-paper px-4 py-10">
      <div className="mx-auto mb-8 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-tf-ink-3">nTrust Forms</p>
        <h1 className="mt-1 text-xl font-medium text-tf-ink">{form.title}</h1>
      </div>
      <FormRunner
        slug={slug}
        schema={schema}
        layout={schema.layout}
        requiresSignIn={form.humanOnly || form.kind === "STUDY"}
        studyRewardUsdc={
          form.kind === "STUDY" && form.study
            ? form.study.payoutUsdcPerTester.toString().replace(/\.?0+$/, "")
            : null
        }
      />
    </div>
  );
}