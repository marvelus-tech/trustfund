"use client";

import { useCallback, useEffect, useState } from "react";

import { BlockRenderer } from "@/components/forms/blocks/BlockRenderer";
import { FormWebMcp } from "@/components/forms/runner/FormWebMcp";
import { nextBlockKey, progressRatio } from "@/lib/forms/logic";
import type { FormDraftSchema } from "@/lib/forms/schema";
import { validateAnswersForSubmit, validateBlockAnswer } from "@/lib/forms/validate";

type FormRunnerProps = {
  slug: string;
  formTitle: string;
  schema: FormDraftSchema;
  layout: FormDraftSchema["layout"];
  versionId?: string;
  requiresSignIn?: boolean;
  studyRewardUsdc?: string | null;
  showViralCta?: boolean;
  embed?: boolean;
  agentJsonUrl?: string | null;
};

export function FormRunner({
  slug,
  formTitle,
  schema,
  layout,
  versionId,
  requiresSignIn,
  studyRewardUsdc,
  showViralCta,
  embed,
  agentJsonUrl,
}: FormRunnerProps) {
  const [resumeToken, setResumeToken] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [currentKey, setCurrentKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(true);

  const trackEvent = useCallback(
    async (type: "view" | "block_view", blockKey?: string) => {
      await fetch(`/api/forms/public/${slug}/event`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          blockKey,
          resumeToken: resumeToken ?? undefined,
          versionId,
        }),
      });
    },
    [resumeToken, slug, versionId],
  );

  useEffect(() => {
    void trackEvent("view");
  }, [trackEvent]);

  useEffect(() => {
    if (currentKey) void trackEvent("block_view", currentKey);
  }, [currentKey, trackEvent]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/forms/public/${slug}/start`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ website: "" }),
        });
        const data = await res.json();
        if (!res.ok) {
          if (data.code === "sign_in_required" || (requiresSignIn && res.status === 401)) {
            throw new Error("Sign in with your tester wallet to start this study form.");
          }
          throw new Error(data.error ?? "Could not start");
        }
        if (cancelled) return;
        setResumeToken(data.resumeToken);
        setCurrentKey(schema.blocks[0]?.key ?? null);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not start form");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [requiresSignIn, slug, schema.blocks]);

  const persist = useCallback(
    async (nextAnswers: Record<string, unknown>, lastKey: string | null, finalize?: boolean) => {
      if (!resumeToken) return false;
      const res = await fetch(`/api/forms/public/${slug}/progress`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeToken,
          answers: nextAnswers,
          lastBlockKey: lastKey,
          finalize,
        }),
      });
      return res.ok;
    },
    [resumeToken, slug],
  );

  const currentBlock = schema.blocks.find((b) => b.key === currentKey) ?? null;

  const advance = useCallback(async () => {
    if (!currentKey) return;
    const block = schema.blocks.find((b) => b.key === currentKey);
    if (block && block.type !== "welcome" && block.type !== "thank_you" && block.type !== "statement") {
      const issue = validateBlockAnswer(block, answers[currentKey]);
      if (issue) {
        setFieldError(issue.message);
        return;
      }
    }
    setFieldError(null);
    const next = nextBlockKey(currentKey, schema, answers);
    await persist(answers, currentKey);
    if (!next) {
      const ok = await persist(answers, currentKey, true);
      if (ok) setDone(true);
      return;
    }
    const nextBlock = schema.blocks.find((b) => b.key === next);
    if (nextBlock?.type === "thank_you") {
      const ok = await persist(answers, next, true);
      if (ok) {
        setCurrentKey(next);
        setDone(true);
      }
      return;
    }
    setCurrentKey(next);
  }, [answers, currentKey, persist, schema]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (layout !== "FOCUSED_FLOW" || !currentBlock) return;
      const num = Number(e.key);
      if (e.key >= "1" && e.key <= "9" && currentBlock.type === "single_choice") {
        const idx = num - 1;
        const opt = currentBlock.options[idx];
        if (opt) {
          setAnswers((a) => ({ ...a, [currentBlock.key]: opt.id }));
          setTimeout(() => void advance(), 200);
        }
      }
      if (currentBlock.type === "yes_no") {
        if (e.key.toLowerCase() === "y") setAnswers((a) => ({ ...a, [currentBlock.key]: "yes" }));
        if (e.key.toLowerCase() === "n") setAnswers((a) => ({ ...a, [currentBlock.key]: "no" }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advance, currentBlock, layout]);

  if (loading) {
    return <p className="text-tf-ink-2">Loading form…</p>;
  }
  if (error) {
    return <p className="text-tf-danger">{error}</p>;
  }

  if (layout === "STUDY_SHEET") {
    return (
      <StudySheetRunner
        schema={schema}
        slug={slug}
        resumeToken={resumeToken}
        studyRewardUsdc={studyRewardUsdc}
        showViralCta={showViralCta}
        answers={answers}
        setAnswers={setAnswers}
        onSubmit={async () => {
          const issues = validateAnswersForSubmit(schema, answers);
          if (issues.length) {
            setFieldError(issues[0]?.message ?? "Check your answers");
            return;
          }
          const ok = await persist(answers, null, true);
          if (ok) setDone(true);
        }}
        done={done}
        fieldError={fieldError}
      />
    );
  }

  const progress = currentKey ? progressRatio(currentKey, schema, answers) : 0;

  return (
    <div className={`mx-auto max-w-2xl ${embed ? "py-2" : ""}`}>
      {agentJsonUrl ? (
        <FormWebMcp slug={slug} title={formTitle} schema={schema} agentJsonUrl={agentJsonUrl} />
      ) : null}
      <div className="mb-8 h-0.5 w-full overflow-hidden rounded-full bg-tf-line">
        <div
          className="h-full bg-tf-accent transition-[width] duration-200 ease-out"
          style={{ width: `${Math.round(progress * 100)}%` }}
        />
      </div>
      {currentBlock ? (
        <div className="min-h-[320px] rounded-2xl border border-tf-line bg-tf-surface p-6 md:p-10">
          <BlockRenderer
            block={currentBlock}
            value={answers[currentBlock.key]}
            onChange={(v) => setAnswers((a) => ({ ...a, [currentBlock.key]: v }))}
            onAdvance={() => void advance()}
            error={fieldError ?? undefined}
            runner={resumeToken ? { slug, resumeToken } : undefined}
            studyRewardUsdc={studyRewardUsdc}
            showViralCta={showViralCta && done && currentBlock.type === "thank_you"}
          />
          {currentBlock.type !== "welcome" &&
          currentBlock.type !== "thank_you" &&
          !done ? (
            <div className="mt-8 flex items-center justify-between gap-4">
              <p className="hidden font-mono text-xs text-tf-ink-3 md:block">Press Enter to continue</p>
              <button type="button" className="tf-btn-primary focus-tf" onClick={() => void advance()}>
                Continue
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
    </div>
  );
}

function StudySheetRunner({
  schema,
  slug,
  resumeToken,
  studyRewardUsdc,
  showViralCta,
  answers,
  setAnswers,
  onSubmit,
  done,
  fieldError,
}: {
  schema: FormDraftSchema;
  slug: string;
  resumeToken: string | null;
  studyRewardUsdc?: string | null;
  showViralCta?: boolean;
  answers: Record<string, unknown>;
  setAnswers: React.Dispatch<React.SetStateAction<Record<string, unknown>>>;
  onSubmit: () => void;
  done: boolean;
  fieldError: string | null;
}) {
  const blocks = schema.blocks.filter((b) => b.type !== "thank_you" || done);

  return (
    <div className="mx-auto max-w-3xl rounded-2xl border border-tf-line bg-tf-surface p-6 md:p-8">
      <div className="divide-y divide-tf-line">
        {blocks.map((block) => (
          <div key={block.key} className="py-6 first:pt-0">
            <BlockRenderer
              block={block}
              value={answers[block.key]}
              onChange={(v) => setAnswers((a) => ({ ...a, [block.key]: v }))}
              error={fieldError ?? undefined}
              runner={resumeToken ? { slug, resumeToken } : undefined}
              studyRewardUsdc={studyRewardUsdc}
              showViralCta={showViralCta && done && block.type === "thank_you"}
            />
          </div>
        ))}
      </div>
      {!done ? (
        <button type="button" className="tf-btn-primary mt-6 focus-tf" onClick={onSubmit}>
          Submit
        </button>
      ) : null}
    </div>
  );
}