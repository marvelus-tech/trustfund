import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { requireFormOwner } from "@/lib/forms/access";
import { answerMatchesFilter, formatAnswerForDisplay } from "@/lib/forms/analytics/answer-labels";
import { parseFormDraft } from "@/lib/forms/schema";

type RouteCtx = { params: Promise<{ id: string }> };

const PAGE_SIZE = 25;

export async function GET(request: Request, ctx: RouteCtx) {
  const { id } = await ctx.params;
  const gate = await requireFormOwner(id);
  if ("error" in gate) {
    if (gate.error === "not_found") return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ error: "Forbidden" }, { status: gate.error === "unauthorized" ? 401 : 403 });
  }

  const url = new URL(request.url);
  const page = Math.max(1, Number(url.searchParams.get("page") ?? "1") || 1);
  const status = url.searchParams.get("status") ?? "all";
  const filterBlock = url.searchParams.get("filterBlock");
  const filterOption = url.searchParams.get("filterOption");
  const drillBlock = url.searchParams.get("drillBlock");
  const drillOption = url.searchParams.get("drillOption");
  const submissionId = url.searchParams.get("submissionId");

  if (submissionId) {
    const row = await prisma.formSubmission.findFirst({
      where: { id: submissionId, formId: id },
      include: {
        answers: true,
        version: { select: { snapshot: true } },
      },
    });
    if (!row) {
      return NextResponse.json({ page: 1, pageSize: 1, total: 0, submissions: [] });
    }
    const formPublished = await prisma.form.findUnique({
      where: { id },
      include: { publishedVersion: { select: { snapshot: true } } },
    });
    const fallbackSchema = formPublished?.publishedVersion
      ? parseFormDraft(formPublished.publishedVersion.snapshot)
      : null;
    const schema = parseFormDraft(row.version.snapshot);
    const blocksByKey = new Map(schema.blocks.map((b) => [b.key, b]));
    const answers = row.answers
      .map((a) => {
        const block = blocksByKey.get(a.blockKey) ?? fallbackSchema?.blocks.find((b) => b.key === a.blockKey);
        if (!block || block.type === "welcome" || block.type === "thank_you" || block.type === "statement") {
          return null;
        }
        return {
          blockKey: a.blockKey,
          title: block.title,
          type: block.type,
          display: formatAnswerForDisplay(block, a.value, a.textValue),
        };
      })
      .filter(Boolean);
    return NextResponse.json({
      page: 1,
      pageSize: 1,
      total: 1,
      submissions: [
        {
          id: row.id,
          status: row.status,
          source: row.source,
          startedAt: row.startedAt.toISOString(),
          completedAt: row.completedAt?.toISOString() ?? null,
          durationMs: row.durationMs,
          answers,
        },
      ],
    });
  }

  const where: {
    formId: string;
    status?: "COMPLETE" | "PARTIAL";
    id?: { in: string[] };
  } = { formId: id };

  if (status === "complete") where.status = "COMPLETE";
  if (status === "partial") where.status = "PARTIAL";

  if (filterBlock && filterOption) {
    const form = await prisma.form.findUnique({
      where: { id },
      include: { publishedVersion: true },
    });
    if (form?.publishedVersion) {
      const schema = parseFormDraft(form.publishedVersion.snapshot);
      const filterBlockDef = schema.blocks.find((b) => b.key === filterBlock);
      if (filterBlockDef) {
        const matching = await prisma.formAnswer.findMany({
          where: {
            blockKey: filterBlock,
            submission: { formId: id, status: status === "partial" ? "PARTIAL" : status === "complete" ? "COMPLETE" : undefined },
          },
          select: { submissionId: true, value: true },
        });
        const ids = [
          ...new Set(
            matching
              .filter((row) => answerMatchesFilter(filterBlockDef!, row.value as unknown, filterOption))
              .map((r) => r.submissionId),
          ),
        ];
        where.id = { in: ids };
      }
    }
  }

  if (drillBlock && drillOption) {
    const form = await prisma.form.findUnique({
      where: { id },
      include: { publishedVersion: true },
    });
    if (form?.publishedVersion) {
      const schema = parseFormDraft(form.publishedVersion.snapshot);
      const drillDef = schema.blocks.find((b) => b.key === drillBlock);
      if (drillDef) {
        const matching = await prisma.formAnswer.findMany({
          where: {
            blockKey: drillBlock,
            submission: { formId: id },
          },
          select: { submissionId: true, value: true },
        });
        const drillIds = [
          ...new Set(
            matching
              .filter((row) => answerMatchesFilter(drillDef, row.value as unknown, drillOption))
              .map((r) => r.submissionId),
          ),
        ];
        if (where.id?.in) {
          const set = new Set(where.id.in);
          where.id = { in: drillIds.filter((i) => set.has(i)) };
        } else {
          where.id = { in: drillIds };
        }
      }
    }
  }

  const total = await prisma.formSubmission.count({ where });

  const rows = await prisma.formSubmission.findMany({
    where,
    orderBy: { startedAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      answers: true,
      version: { select: { snapshot: true } },
    },
  });

  const formPublished = await prisma.form.findUnique({
    where: { id },
    include: { publishedVersion: { select: { snapshot: true } } },
  });
  const fallbackSchema = formPublished?.publishedVersion
    ? parseFormDraft(formPublished.publishedVersion.snapshot)
    : null;

  const submissions = rows.map((sub) => {
    const schema = parseFormDraft(sub.version.snapshot);
    const blocksByKey = new Map(schema.blocks.map((b) => [b.key, b]));
    const answers = sub.answers
      .map((a) => {
        const block = blocksByKey.get(a.blockKey) ?? fallbackSchema?.blocks.find((b) => b.key === a.blockKey);
        if (!block || block.type === "welcome" || block.type === "thank_you" || block.type === "statement") {
          return null;
        }
        return {
          blockKey: a.blockKey,
          title: block.title,
          type: block.type,
          display: formatAnswerForDisplay(block, a.value, a.textValue),
        };
      })
      .filter(Boolean);

    return {
      id: sub.id,
      status: sub.status,
      source: sub.source,
      startedAt: sub.startedAt.toISOString(),
      completedAt: sub.completedAt?.toISOString() ?? null,
      durationMs: sub.durationMs,
      answers,
    };
  });

  return NextResponse.json({
    page,
    pageSize: PAGE_SIZE,
    total,
    submissions,
  });
}