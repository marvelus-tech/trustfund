import { notFound, redirect } from "next/navigation";

import { FormResultsReport } from "@/components/forms/results/FormResultsReport";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { requireFormOwner } from "@/lib/forms/access";
import { signInRedirectPath } from "@/lib/sign-in";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ submission?: string; media?: string; t?: string }>;
};

export default async function FormResultsPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "unauthorized") redirect(signInRedirectPath(`/forms/${id}/results`));
    notFound();
  }

  return (
    <RoutePageShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-medium text-tf-text">{gate.form.title}</h1>
        </header>

        <FormResultsReport
          formId={id}
          slug={gate.form.slug}
          focusSubmissionId={query.submission ?? null}
        />
      </div>
    </RoutePageShell>
  );
}