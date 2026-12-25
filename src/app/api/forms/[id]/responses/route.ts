import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { buildJsonExport } from "@/lib/forms/export";
import { parseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format");
  if (format === "csv") {
    return exportCsv(id, gate.form.title);
  }
  if (format === "json") {
    return exportJson(id, url.searchParams.get("status") ?? undefined);
  }

  const submissions = await prisma.formSubmission.findMany({
    where: { formId: id },
    orderBy: { startedAt: "desc" },
    include: { answers: true, version: { select: { versionNumber: true } } },
    take: 500,
  });

  const complete = submissions.filter((s) => s.status === "COMPLETE").length;
  const partial = submissions.filter((s) => s.status === "PARTIAL").length;

  return NextResponse.json({
    metrics: {
      total: submissions.length,
      complete,
      partial,
      completionRate: submissions.length ? complete / submissions.length : 0,
    },
    submissions: submissions.map((s) => ({
      id: s.id,
      status: s.status,
      versionNumber: s.version.versionNumber,
      startedAt: s.startedAt.toISOString(),
      completedAt: s.completedAt?.toISOString() ?? null,
      durationMs: s.durationMs,
      answers: Object.fromEntries(s.answers.map((a) => [a.blockKey, a.value])),
    })),
  });
}

async function exportCsv(formId: string, title: string) {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    include: {
      publishedVersion: true,
      submissions: {
        where: { status: "COMPLETE" },
        include: { answers: true },
        orderBy: { completedAt: "asc" },
      },
    },
  });
  if (!form?.publishedVersion) {
    return NextResponse.json({ error: "No published version" }, { status: 400 });
  }

  const schema = parseFormDraft(form.publishedVersion.snapshot);
  const questionKeys = schema.blocks
    .filter((b) => b.type !== "welcome" && b.type !== "thank_you")
    .map((b) => ({ key: b.key, title: b.title }));

  const header = ["submission_id", "completed_at", ...questionKeys.map((q) => q.key)];
  const rows = form.submissions.map((sub) => {
    const byKey = new Map(sub.answers.map((a) => [a.blockKey, a.textValue ?? JSON.stringify(a.value)]));
    return [
      sub.id,
      sub.completedAt?.toISOString() ?? "",
      ...questionKeys.map((q) => csvEscape(byKey.get(q.key) ?? "")),
    ];
  });

  const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const safeName = title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "form";

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeName}-responses.csv"`,
    },
  });
}

async function exportJson(formId: string, status?: string) {
  const form = await prisma.form.findUnique({
    where: { id: formId },
    include: {
      publishedVersion: true,
      submissions: {
        include: { answers: true, media: true },
        orderBy: { startedAt: "desc" },
        take: 2000,
      },
    },
  });
  if (!form?.publishedVersion) {
    return NextResponse.json({ error: "No published version" }, { status: 400 });
  }

  const payload = buildJsonExport(form.publishedVersion.snapshot, form.submissions, status);
  const safeName = form.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "form";

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeName}-responses.json"`,
    },
  });
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}