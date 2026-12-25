import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { requireFormOwner } from "@/lib/forms/access";
import { prisma } from "@/lib/db";

type PageProps = { params: Promise<{ id: string }> };

export default async function FormResultsPage({ params }: PageProps) {
  const { id } = await params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "unauthorized") redirect(`/?next=/forms/${id}/results`);
    notFound();
  }

  const submissions = await prisma.formSubmission.findMany({
    where: { formId: id },
    orderBy: { startedAt: "desc" },
    include: { answers: true },
    take: 200,
  });

  const complete = submissions.filter((s) => s.status === "COMPLETE").length;

  return (
    <RoutePageShell>
      <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-medium text-tf-text">{gate.form.title}</h1>
        <p className="text-sm text-tf-muted">Responses and export.</p>
      </header>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-tf-muted">
          {submissions.length} responses · {complete} complete ·{" "}
          {submissions.length ? Math.round((complete / submissions.length) * 100) : 0}% completion
        </p>
        <div className="flex gap-2">
          <Link href={`/forms/${id}/edit`} className="tf-btn-secondary focus-tf">
            Builder
          </Link>
          <a
            href={`/api/forms/${id}/responses?format=csv`}
            className="tf-btn-primary focus-tf"
          >
            Export CSV
          </a>
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-tf-border">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-tf-border bg-tf-subtle text-tf-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Started</th>
              <th className="px-3 py-2 font-medium">Status</th>
              <th className="px-3 py-2 font-medium">Duration</th>
              <th className="px-3 py-2 font-medium">Answers</th>
            </tr>
          </thead>
          <tbody>
            {submissions.map((sub) => (
              <tr key={sub.id} className="border-b border-tf-border last:border-0">
                <td className="px-3 py-2 font-mono text-xs">{sub.startedAt.toISOString()}</td>
                <td className="px-3 py-2">{sub.status.toLowerCase()}</td>
                <td className="px-3 py-2 font-mono text-xs">
                  {sub.durationMs ? `${Math.round(sub.durationMs / 1000)}s` : "—"}
                </td>
                <td className="px-3 py-2 font-mono text-xs">{sub.answers.length} fields</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      </div>
    </RoutePageShell>
  );
}