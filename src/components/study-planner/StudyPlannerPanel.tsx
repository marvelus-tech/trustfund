"use client";

import { useMemo, useState } from "react";

import { formatQuoteText, quoteStudyBudget } from "@/lib/study-planner/quote";
import { formatScopeText, scopeSolanaStudy } from "@/lib/study-planner/scope";
import { createStudyHandoffLink } from "@/lib/study-planner/handoff";
import { PRODUCT_TYPES, STUDY_GOALS, USER_SEGMENTS } from "@/lib/study-planner/enums";

import { StudyPlannerWebMcp } from "./StudyPlannerWebMcp";

export function StudyPlannerPanel() {
  const [productType, setProductType] = useState<string>("dex");
  const [goal, setGoal] = useState<string>("swap");
  const [userSegment, setUserSegment] = useState<string>("active_trader");
  const [testerCount, setTesterCount] = useState(5);

  const scope = useMemo(
    () =>
      scopeSolanaStudy({
        product_type: productType,
        goal,
        user_segment: userSegment,
      }),
    [productType, goal, userSegment],
  );

  const quote = useMemo(
    () => quoteStudyBudget({ tester_count: testerCount, pack: "auto" }),
    [testerCount],
  );

  const handoff = useMemo(
    () =>
      createStudyHandoffLink({
        scope_id: scope.scope_id,
        product_type: productType,
        goal,
        user_segment: userSegment,
        tester_count: testerCount,
      }),
    [scope.scope_id, productType, goal, userSegment, testerCount],
  );

  const scopeText = formatScopeText(scope);
  const quoteText = formatQuoteText(quote);

  return (
    <div className="space-y-8">
      <StudyPlannerWebMcp />
      <div className="grid gap-6 lg:grid-cols-2">
        <fieldset className="ledger-waitlist-card space-y-4 p-5">
          <legend className="text-lg font-medium text-tf-ink">Scope</legend>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-tf-ink">Product type</span>
            <select
              className="ledger-form-input"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
            >
              {PRODUCT_TYPES.map((p) => (
                <option key={p} value={p}>
                  {p.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-tf-ink">Goal</span>
            <select className="ledger-form-input" value={goal} onChange={(e) => setGoal(e.target.value)}>
              {STUDY_GOALS.map((g) => (
                <option key={g} value={g}>
                  {g.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-tf-ink">User segment</span>
            <select
              className="ledger-form-input"
              value={userSegment}
              onChange={(e) => setUserSegment(e.target.value)}
            >
              {USER_SEGMENTS.map((s) => (
                <option key={s} value={s}>
                  {s.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium text-tf-ink">Testers</span>
            <input
              type="number"
              min={1}
              max={50}
              className="ledger-form-input font-mono"
              value={testerCount}
              onChange={(e) => setTesterCount(Number(e.target.value) || 5)}
            />
          </label>
        </fieldset>

        <div className="ledger-waitlist-card space-y-4 p-5">
          <h2 className="text-lg font-medium text-tf-ink">{scope.study_title}</h2>
          <p className="text-sm text-tf-ink-2">{scope.objective}</p>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-tf-ink">
            {scope.tasks.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <p className="font-mono text-xs text-tf-ink-3">Scope ID: {scope.scope_id}</p>
        </div>
      </div>

      <div className="ledger-waitlist-card grid gap-6 p-5 lg:grid-cols-2">
        <pre className="whitespace-pre-wrap text-sm text-tf-ink-2">{quoteText}</pre>
        <pre className="whitespace-pre-wrap text-sm text-tf-ink-2">{scopeText}</pre>
      </div>

      <MotionCta href={handoff.url} />
    </div>
  );
}

function MotionCta({ href }: { href: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <a href={href} className="ledger-btn-primary focus-tf">
        Continue on nTrust
      </a>
      <a href="/guides/solana-user-testing" className="text-sm text-tf-accent-dim hover:underline focus-tf">
        Read the Solana user testing guide
      </a>
    </div>
  );
}