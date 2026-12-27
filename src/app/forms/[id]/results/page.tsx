import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { FormResultsDashboard } from "@/components/forms/results/FormResultsDashboard";
import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { requireFormOwner } from "@/lib/forms/access";
import { prisma } from "@/lib/db";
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

  const submissions = await prisma.formSubmission.findMany({
    where: { formId: id },
    orderBy: { startedAt: "desc" },
    include: { answers: true, media: true },
    take: 200,
  });

  const complete = submissions.filter((s) => s.status === "COMPLETE").length;

  return (
    <RoutePageShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-6">
          <h1 className="text-2xl font-medium text-tf-text">{gate.form.title}</h1>
          <p className="text-sm text-tf-muted">Responses, funnel, themes, and webhooks.</p>
        </header>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-tf-muted">
            {submissions.length} responses · {complete} complete ·{" "}
            {submissions.length ? Math.round((complete / submissions.length) * 100) : 0}% completion
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href={`/forms/${id}/edit`} className="tf-btn-secondary focus-tf">
              Builder
            </Link>
            <a href={`/api/forms/${id}/responses?format=csv`} className="tf-btn-secondary focus-tf">
              Export CSV
            </a>
            <a href={`/api/forms/${id}/responses?format=json`} className="tf-btn-primary focus-tf">
              Export JSON
            </a>
          </div>
        </div>

        <FormResultsDashboard
          formId={id}
          slug={gate.form.slug}
          focusSubmissionId={query.submission ?? null}
        />

        <div className="mt-8 overflow-x-auto rounded-xl border border-tf-border">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-tf-border bg-tf-subtle text-tf-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Started</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Source</th>
                <th className="px-3 py-2 font-medium">Duration</th>
                <th className="px-3 py-2 font-medium">Answers</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((sub) => (
                <tr
                  key={sub.id}
                  className={`border-b border-tf-border last:border-0 ${
                    query.submission === sub.id ? "bg-tf-accent-soft" : ""
                  }`}
                >
                  <td className="px-3 py-2 font-mono text-xs">{sub.startedAt.toISOString()}</td>
                  <td className="px-3 py-2">{sub.status.toLowerCase()}</td>
                  <td className="px-3 py-2 font-mono text-xs">{sub.source}</td>
                  <td className="px-3 py-2 font-mono text-xs">
                    {sub.durationMs ? `${Math.round(sub.durationMs / 1000)}s` : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <span className="font-mono text-xs">{sub.answers.length} fields</span>
                    {sub.media.some((m) => m.transcript) ? (
                      <p className="mt-1 text-xs text-tf-muted">
                        {sub.media.map((m) => m.transcript?.slice(0, 120)).filter(Boolean).join(" · ")}
                      </p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </RoutePageShell>
  );
}