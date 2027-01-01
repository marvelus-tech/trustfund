import Link from "next/link";
import { redirect } from "next/navigation";

import { RoutePageShell } from "@/components/layout/RoutePageShell";
import { requireSignedIn } from "@/lib/forms/access";
import { signInRedirectPath } from "@/lib/sign-in";
import { prisma } from "@/lib/db";
import { FormSurveyCapBanner } from "@/components/forms/FormSurveyCapBanner";
import { buildResponseCapSnapshot, isSurveyPricingEnforced } from "@/lib/forms/survey-pricing";

export default async function FormsDashboardPage() {
  const session = await requireSignedIn();
  if (!session) redirect(signInRedirectPath("/forms"));

  const owner = await prisma.user.findUnique({
    where: { id: session.sub },
    select: { isFounding: true },
  });

  const forms = await prisma.form.findMany({
    where: { ownerId: session.sub, deletedAt: null },
    orderBy: { updatedAt: "desc" },
    include: { publishedVersion: { select: { versionNumber: true } } },
  });

  const completeByForm =
    forms.length === 0
      ? []
      : await prisma.formSubmission.groupBy({
          by: ["formId"],
          where: { formId: { in: forms.map((f) => f.id) }, status: "COMPLETE" },
          _count: { _all: true },
        });
  const completeMap = new Map(completeByForm.map((row) => [row.formId, row._count._all]));
  const pricingEnforced = isSurveyPricingEnforced();

  return (
    <RoutePageShell>
      <PageHeading
        className="mx-auto max-w-4xl px-4 py-8"
        heading="Forms"
        sub="Build surveys and study questionnaires."
      />
      <div className="mx-auto max-w-4xl px-4">
      <div className="mb-6 flex justify-between gap-4">
        <p className="max-w-xl text-sm text-tf-muted">
          Signed-in wallet builders only in Phase 1. Publish to share a public link at{" "}
          <span className="font-mono text-tf-ink">/f/your-slug</span>.
        </p>
        <CreateFormButton />
      </div>
      <ul className="divide-y divide-tf-border rounded-xl border border-tf-border bg-tf-surface">
        {forms.length === 0 ? (
          <li className="p-6 text-sm text-tf-muted">No forms yet. Create one to start.</li>
        ) : (
          forms.map((form) => (
            <li key={form.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <Link href={`/forms/${form.id}/edit`} className="font-medium text-tf-text hover:text-tf-accent focus-tf">
                  {form.title}
                </Link>
                <p className="font-mono text-xs text-tf-muted">
                  /f/{form.slug} · {form.status.toLowerCase()}
                  {form.publishedVersion ? ` · v${form.publishedVersion.versionNumber}` : ""}
                </p>
                {owner ? (
                  <FormSurveyCapBanner
                    formId={form.id}
                    title={form.title}
                    usage={buildResponseCapSnapshot({
                      enforced: pricingEnforced,
                      form,
                      owner,
                      completeCount: completeMap.get(form.id) ?? 0,
                    })}
                  />
                ) : null}
              </div>
              <div className="flex gap-2 text-sm">
                <Link href={`/forms/${form.id}/edit`} className="tf-btn-secondary focus-tf">
                  Edit
                </Link>
                <Link href={`/forms/${form.id}/results`} className="tf-btn-secondary focus-tf">
                  Results
                </Link>
              </div>
            </li>
          ))
        )}
      </ul>
      </div>
    </RoutePageShell>
  );
}

function PageHeading({
  className,
  heading,
  sub,
}: {
  className: string;
  heading: string;
  sub: string;
}) {
  return (
    <div className={className}>
      <h1 className="text-2xl font-medium text-tf-text">{heading}</h1>
      <p className="mt-1 text-sm text-tf-muted">{sub}</p>
    </div>
  );
}

function CreateFormButton() {
  return (
    <Link href="/forms/new" className="tf-btn-primary focus-tf">
      New form
    </Link>
  );
}