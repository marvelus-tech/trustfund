"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode } from "react";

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

const inputClass =
  "w-full rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm text-tf-text shadow-sm focus-tf";

function readStoredReferralCode(): string | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(WAITLIST_REF_SESSION_KEY);
    return raw?.trim() || undefined;
  } catch {
    return undefined;
  }
}

export function WaitlistForm({ defaultSegment = "tester" }: { defaultSegment?: WaitlistSegmentInput }) {
  const router = useRouter();
  const [segment, setSegment] = useState<WaitlistSegmentInput>(defaultSegment);
  const [wizardStep, setWizardStep] = useState<WizardStep>(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [whatToTest, setWhatToTest] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState<string | null>(null);

  const stepPanelId = useId();
  const stepFocusRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (wizardStep !== 2) return;
    const id = requestAnimationFrame(() => stepFocusRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [wizardStep, segment]);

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
          source: "prelaunch-home",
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

  const shellClass =
    "space-y-5 rounded-2xl border border-tf-border bg-tf-bg p-5 shadow-sm sm:p-6";

  return (
    <div id="waitlist" className={shellClass}>
      {wizardStep === 1 ? (
        <MotionPanel key="step1" className="space-y-4">
          <div className="space-y-2">
            <p className="tf-section-label">{sectionB.step1Eyebrow}</p>
            <h2 className="text-lg font-medium tracking-tight text-tf-text">{sectionB.step1Question}</h2>
          </div>
          <MotionPanel role="group" aria-label={sectionB.step1Question} className="space-y-3">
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
          </MotionPanel>
          <p className="text-xs text-tf-muted">{sectionB.footnote}</p>
        </MotionPanel>
      ) : (
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <MotionPanel key="step2" id={stepPanelId} className="space-y-4">
            <MotionPanel className="flex flex-wrap items-center gap-3">
              <button
                ref={stepFocusRef}
                type="button"
                data-step-focus
                className="inline-flex items-center gap-1 rounded text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf"
                onClick={() => {
                  setWizardStep(1);
                  setError(null);
                  setState("idle");
                }}
              >
                <span aria-hidden>←</span> {sectionB.backLabel}
              </button>
              <p className="tf-section-label" aria-live="polite">
                {segment === "brand" ? sectionB.step2Brand : sectionB.step2Tester}
              </p>
            </MotionPanel>

            {segment === "tester" ? (
              <MotionPanel className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-tf-text">
                    {sectionB.fields.tester.email}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder={sectionB.fields.tester.emailPlaceholder}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-tf-text">
                    {sectionB.fields.tester.name}
                  </span>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                  />
                </label>
              </MotionPanel>
            ) : (
              <MotionPanel className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-tf-text">
                    {sectionB.fields.brand.email}
                  </span>
                  <input
                    type="email"
                    name="email"
                    autoComplete="work email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder={sectionB.fields.brand.emailPlaceholder}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-tf-text">
                    {sectionB.fields.brand.businessName}
                  </span>
                  <input
                    type="text"
                    name="company"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className={inputClass}
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-tf-text">
                    {sectionB.fields.brand.whatToTest}
                  </span>
                  <textarea
                    name="whatToTest"
                    rows={3}
                    value={whatToTest}
                    onChange={(e) => setWhatToTest(e.target.value)}
                    className={`${inputClass} resize-y min-h-[5rem]`}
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
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={state === "loading"}
              className="tf-btn-primary focus-tf w-full disabled:opacity-60"
            >
              {state === "loading"
                ? "Saving…"
                : segment === "brand"
                  ? sectionB.submitBrand
                  : sectionB.submitTester}
            </button>
          </MotionPanel>
        </form>
      )}
    </div>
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
      className="group waitlist-segment-choice flex w-full items-center justify-between gap-4 rounded-xl border border-tf-border bg-white px-4 py-3.5 text-left transition-[border-color,box-shadow] duration-200 focus-tf hover:border-tf-accent/45 hover:shadow-sm"
    >
      <span className="min-w-0">
        <span className="block text-sm font-medium text-tf-text">{label}</span>
        <span className="mt-1 block text-xs text-pretty text-tf-muted">{hint}</span>
      </span>
      <span
        className="shrink-0 text-tf-accent opacity-80 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden
      >
        →
      </span>
    </button>
  );
}