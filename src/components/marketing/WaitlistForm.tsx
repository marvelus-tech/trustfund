"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

import { buildWaitlistPrefillFromSearchParams } from "@/lib/study-planner/handoff";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import {
  WAITLIST_REF_SESSION_KEY,
  writeReferralSnapshot,
  referralUrlForCode,
} from "@/lib/waitlist-referral-shared";
import type { WaitlistSegmentInput } from "@/lib/waitlist-schema";

const { sectionB } = prelaunchHome;

type FormState = "idle" | "loading" | "error";
type WizardStep = 1 | 2;

function readStoredReferralCode(): string | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(WAITLIST_REF_SESSION_KEY);
    return raw?.trim() || undefined;
  } catch {
    return undefined;
  }
}

function isWaitlistSegment(value: string | null): value is WaitlistSegmentInput {
  return value === "tester" || value === "brand";
}

export function WaitlistForm({ defaultSegment = "tester" }: { defaultSegment?: WaitlistSegmentInput }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [segment, setSegment] = useState<WaitlistSegmentInput>(defaultSegment);
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [whatToTest, setWhatToTest] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState<string | null>(null);
  const [handoffMeta, setHandoffMeta] = useState<{
    product?: string;
    goal?: string;
    userSegment?: string;
    testers?: number;
    pack?: string;
    scopeId?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  }>({});

  const stepPanelId = useId();
  const stepFocusRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (wizardStep !== 2) return;
    const id = requestAnimationFrame(() => stepFocusRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [wizardStep, segment]);

  useEffect(() => {
    const fromQuery = searchParams.get("segment");
    if (isWaitlistSegment(fromQuery)) {
      setSegment(fromQuery);
      setWizardStep(2);
    }

    const { whatToTest: prefill, handoff } = buildWaitlistPrefillFromSearchParams(searchParams);
    if (prefill) {
      setWhatToTest((prev) => (prev.trim() ? prev : prefill));
      if (fromQuery === "brand" || searchParams.get("src") === "chatgpt") {
        setSegment("brand");
        setWizardStep(2);
      }
    }
    if (Object.keys(handoff).length > 0) {
      setHandoffMeta(handoff);
    }

    if (typeof window !== "undefined" && window.location.hash === "#waitlist") {
      requestAnimationFrame(() => {
        document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [searchParams]);

  function chooseSegment(next: WaitlistSegmentInput) {
    setSegment(next);
    setError(null);
    setWizardStep(2);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setState("error");
      setError("Enter a valid email address.");
      return;
    }

    const referredByCode = segment === "tester" ? readStoredReferralCode() : undefined;

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          segment,
          name: name.trim() || undefined,
          company: company.trim() || undefined,
          whatToTest: whatToTest.trim() || undefined,
          website,
          referredByCode,
          source:
            searchParams.get("src") === "chatgpt"
              ? "chatgpt-study-planner"
              : handoffMeta.scopeId
                ? "study-planner-handoff"
                : "prelaunch-home",
          utmSource: handoffMeta.utmSource,
          utmMedium: handoffMeta.utmMedium,
          utmCampaign: handoffMeta.utmCampaign,
          handoffProduct: handoffMeta.product,
          handoffGoal: handoffMeta.goal,
          handoffUserSegment: handoffMeta.userSegment,
          handoffTesterCount: handoffMeta.testers,
          handoffPack: handoffMeta.pack,
          handoffScopeId: handoffMeta.scopeId,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        referralCode?: string;
        referralUrl?: string;
        pendingReferralsCount?: number;
        verifiedReferralsCount?: number;
      };
      if (!res.ok) {
        setState("error");
        setError(data.error ?? "Could not save your spot. Try again.");
        return;
      }

      if (segment === "brand") {
        router.push("/waitlist/confirmed?role=brand");
        return;
      }

      if (data.referralCode) {
        const referralUrl =
          typeof window !== "undefined"
            ? referralUrlForCode(data.referralCode, window.location.origin)
            : (data.referralUrl ?? referralUrlForCode(data.referralCode));
        writeReferralSnapshot({
          referralCode: data.referralCode,
          referralUrl,
          pendingReferralsCount: data.pendingReferralsCount ?? 0,
          verifiedReferralsCount: data.verifiedReferralsCount ?? 0,
        });
        router.push(`/waitlist/confirmed?code=${encodeURIComponent(data.referralCode)}`);
        return;
      }

      router.push("/waitlist/confirmed?role=tester");
    } catch {
      setState("error");
      setError("Network error. Check your connection and try again.");
    }
  }

  return (
    <div id="waitlist" className="ledger-waitlist-card max-w-[36rem]" data-waitlist-form>
      {wizardStep === 1 ? (
        <MotionPanel key="step1" className="space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-tf-line-on-white pb-3">
            <h2 className="text-xl font-semibold tracking-tight text-tf-ink">{sectionB.title}</h2>
            <StepProgress step={1} />
          </div>
          <fieldset className="ledger-waitlist-fieldset">
            <legend className="ledger-waitlist-legend">Choose one to continue</legend>
            <div className="flex flex-col gap-2.5" role="group">
              <SegmentChoice
                label={sectionB.tabs.tester.label}
                hint={sectionB.tabs.tester.hint}
                onChoose={() => chooseSegment("tester")}
              />
              <SegmentChoice
                label={sectionB.tabs.brand.label}
                hint={sectionB.tabs.brand.hint}
                onChoose={() => chooseSegment("brand")}
              />
            </div>
          </fieldset>
          <p className="flex items-center justify-center gap-1.5 border-t border-tf-line-on-white pt-3 text-center font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">
            <LockIcon />
            {sectionB.footnote}
          </p>
        </MotionPanel>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <MotionPanel key="step2" id={stepPanelId} className="space-y-4 border-t-0">
            <Step2Header
              stepFocusRef={stepFocusRef}
              onBack={() => {
                setWizardStep(1);
                setError(null);
                setState("idle");
              }}
            />

            {segment === "tester" ? (
              <MotionPanel className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[0.8125rem] font-medium text-tf-ink">
                    {sectionB.fields.tester.email}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ledger-form-input"
                    placeholder={sectionB.fields.tester.emailPlaceholder}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[0.8125rem] font-medium text-tf-ink">
                    {sectionB.fields.tester.name}
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="ledger-form-input"
                  />
                </label>
              </MotionPanel>
            ) : (
              <MotionPanel className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-[0.8125rem] font-medium text-tf-ink">
                    {sectionB.fields.brand.email}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="work email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="ledger-form-input"
                    placeholder={sectionB.fields.brand.emailPlaceholder}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[0.8125rem] font-medium text-tf-ink">
                    {sectionB.fields.brand.businessName}
                  </span>
                  <input
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="ledger-form-input"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-[0.8125rem] font-medium text-tf-ink">
                    {sectionB.fields.brand.whatToTest}
                  </span>
                  <textarea
                    name="whatToTest"
                    rows={3}
                    value={whatToTest}
                    onChange={(e) => setWhatToTest(e.target.value)}
                    className="ledger-form-input min-h-[5rem] resize-y py-2.5"
                  />
                </label>
              </MotionPanel>
            )}

            <label className="sr-only" aria-hidden>
              Website
              <input
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </label>

            {error ? (
              <p className="text-sm text-tf-danger" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={state === "loading"}
              className="ledger-btn-primary mt-1 focus-tf"
            >
              {state === "loading"
                ? "Joining…"
                : segment === "brand"
                  ? sectionB.submitBrand
                  : sectionB.submitTester}
            </button>
            <p className="text-center font-mono text-[0.6875rem] tracking-wide text-tf-ink-3">
              {sectionB.trustMicro}
            </p>
          </MotionPanel>
        </form>
      )}
    </div>
  );
}

function Step2Header({
  stepFocusRef,
  onBack,
}: {
  stepFocusRef: React.RefObject<HTMLButtonElement | null>;
  onBack: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-tf-line-on-white pb-3">
      <div className="space-y-0.5">
        <button
          ref={stepFocusRef}
          type="button"
          className="inline-flex items-center gap-1 text-sm font-medium text-tf-accent-dim hover:text-tf-accent focus-tf"
          onClick={onBack}
        >
          <span aria-hidden>←</span> {sectionB.backLabel}
        </button>
        <p className="text-[0.8125rem] text-tf-ink-2">Step 2 of 2 · enter your details</p>
      </div>
      <StepProgress step={2} />
    </div>
  );
}

function StepProgress({ step }: { step: WizardStep }) {
  return (
    <span className="ledger-step-prog flex gap-1" role="img" aria-label={`Step ${step} of 2`}>
      <i className={step >= 1 ? "on" : ""} />
      <i className={step >= 2 ? "on" : ""} />
    </span>
  );
}

function MotionPanel({
  children,
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement> & { children: ReactNode }) {
  return (
    <div className={`waitlist-wizard-panel ${className}`} {...props}>
      {children}
    </div>
  );
}

function SegmentChoice({
  label,
  hint,
  onChoose,
}: {
  label: string;
  hint: string;
  onChoose: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onChoose}
      className="ledger-segment-choice group"
      aria-label={`${label}. ${hint}`}
    >
      <span className="min-w-0 flex-1 text-left">
        <span className="ledger-segment-choice-label">{label}</span>
        <span className="ledger-segment-choice-hint">{hint}</span>
      </span>
      <span className="ledger-segment-arrow" aria-hidden>
        →
      </span>
    </button>
  );
}

function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}