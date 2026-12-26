import { notFound, redirect } from "next/navigation";

import { FormBuilderStudio } from "@/components/forms/builder/FormBuilderStudio";
import { requireFormOwner } from "@/lib/forms/access";
import { draftSchemaFromForm } from "@/lib/forms/api";
import { parseFormSettings } from "@/lib/forms/settings";
import { prisma } from "@/lib/db";
import { signInRedirectPath } from "@/lib/sign-in";

type PageProps = { params: Promise<{ id: string }> };

export default async function FormEditPage({ params }: PageProps) {
  const { id } = await params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "unauthorized") redirect(signInRedirectPath(`/forms/${id}/edit`));
    notFound();
  }

  const form = await prisma.form.findUnique({
    where: { id },
    include: { publishedVersion: { select: { versionNumber: true } } },
  });
  if (!form) notFound();

  return (
    <FormBuilderStudio
      formId={form.id}
      initialSchema={draftSchemaFromForm(form)}
      initialMeta={{
        id: form.id,
        title: form.title,
        slug: form.slug,
        kind: form.kind,
        status: form.status,
        draftRevision: form.draftRevision,
        layout: form.layout as "FOCUSED_FLOW" | "STUDY_SHEET",
        publishedVersionNumber: form.publishedVersion?.versionNumber ?? null,
        agentSubmitEnabled: form.agentSubmitEnabled,
        settings: parseFormSettings(form.settings),
      }}
    />
  );
}