"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { forwardRef, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { buildWaitlistPrefillFromSearchParams } from "@/lib/study-planner/handoff";
import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import {
  WAITLIST_REF_SESSION_KEY,
  writeReferralSnapshot,
  referralUrlForCode,
} from "@/lib/waitlist-referral-shared";
import type { WaitlistSegmentInput } from "@/lib/waitlist-schema";
import { CheckIcon, ChevronTripleLeftIcon, ChevronTripleRightIcon } from "@/components/ui/heroicons";

const { sectionB } = prelaunchHome;

const ROLE_META: Record<
  WaitlistSegmentInput,
  { primaryValue: string; secondaryValue: string }
> = {
  tester: { primaryValue: "100%", secondaryValue: "of listed reward" },
  brand: { primaryValue: "USDC", secondaryValue: "escrowed per study" },
};

type FormState = "idle" | "loading" | "error";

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

const SEGMENTS: WaitlistSegmentInput[] = ["tester", "brand"];

type WaitlistFormProps = {
  defaultSegment?: WaitlistSegmentInput;
  variant?: "home" | "testers";
  waitlistTitle?: string;
};

export function WaitlistForm({
  defaultSegment = "tester",
  variant = "home",
  waitlistTitle,
}: WaitlistFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const testerOnly = variant === "testers";
  const [segment, setSegment] = useState<WaitlistSegmentInput | null>(
    testerOnly ? "tester" : null,
  );
  const [formRevealed, setFormRevealed] = useState(testerOnly);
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

  const roleGroupId = useId();
  const fieldsId = useId();
  const emailInputRef = useRef<HTMLInputElement>(null);
  const testerCardRef = useRef<HTMLButtonElement>(null);
  const brandCardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!formRevealed) return;
    const id = requestAnimationFrame(() => emailInputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [formRevealed, segment]);

  useEffect(() => {
    const fromQuery = searchParams.get("segment");
    if (isWaitlistSegment(fromQuery)) {
      setSegment(fromQuery);
      setFormRevealed(true);
    }

    const { whatToTest: prefill, handoff } = buildWaitlistPrefillFromSearchParams(searchParams);
    if (prefill) {
      setWhatToTest((prev) => (prev.trim() ? prev : prefill));
      const srcParam = searchParams.get("src");
      if (fromQuery === "brand" || srcParam === "chatgpt" || srcParam === "study-planner") {
        setSegment("brand");
        setFormRevealed(true);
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
  }, [searchParams, defaultSegment]);

  function selectSegment(next: WaitlistSegmentInput) {
    setSegment(next);
    setFormRevealed(true);
    setError(null);
    setState("idle");
  }

  function onRoleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const current = segment ?? "tester";
    const idx = SEGMENTS.indexOf(current);
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      e.preventDefault();
      const next = SEGMENTS[(idx + 1) % SEGMENTS.length]!;
      selectSegment(next);
      (next === "tester" ? testerCardRef : brandCardRef).current?.focus();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = SEGMENTS[(idx - 1 + SEGMENTS.length) % SEGMENTS.length]!;
      selectSegment(next);
      (next === "tester" ? testerCardRef : brandCardRef).current?.focus();
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!segment) {
      setError("Choose tester or brand to continue.");
      return;
    }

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
          source: (() => {
            if (variant === "testers") return "testers-landing";
            const src = searchParams.get("src")?.trim() ?? "";
            if (src === "chatgpt") return "chatgpt-study-planner";
            if (src === "study-planner") return "study-planner-web";
            if (src) return src.slice(0, 80);
            if (handoffMeta.scopeId) return "study-planner-handoff";
            return "prelaunch-home";
          })(),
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

  const submitLabel =
    state === "loading"
      ? "Joining…"
      : segment === "brand"
        ? sectionB.submitBrand
        : segment === "tester"
          ? sectionB.submitTester
          : "Join the waitlist";

  return (
    <div id="waitlist" className="ledger-waitlist-card waitlist-form-shell max-w-[36rem]" data-waitlist-form>
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-tf-ink">
        {waitlistTitle ?? sectionB.title}
      </h2>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        {testerOnly ? null : (
          <div
            className="waitlist-role-tray"
            role="radiogroup"
            id={roleGroupId}
            aria-labelledby={`${roleGroupId}-label`}
            onKeyDown={onRoleKeyDown}
          >
            <span id={`${roleGroupId}-label`} className="sr-only">
              Choose your waitlist role
            </span>
            <RoleCardWrap>
              <RoleCard
                ref={testerCardRef}
                segment="tester"
                label={sectionB.tabs.tester.label}
                hint={sectionB.tabs.tester.hint}
                primaryValue={ROLE_META.tester.primaryValue}
                secondaryValue={ROLE_META.tester.secondaryValue}
                selected={segment === "tester"}
                onSelect={() => selectSegment("tester")}
              />
              <Link
                href="/testers"
                className="mt-2 block text-center text-sm font-medium text-tf-accent-dim underline-offset-2 hover:underline focus-tf"
              >
                See paid tester benefits
              </Link>
            </RoleCardWrap>
            <RoleCardWrap>
              <RoleCard
                ref={brandCardRef}
                segment="brand"
                label={sectionB.tabs.brand.label}
                hint={sectionB.tabs.brand.hint}
                primaryValue={ROLE_META.brand.primaryValue}
                secondaryValue={ROLE_META.brand.secondaryValue}
                selected={segment === "brand"}
                onSelect={() => selectSegment("brand")}
              />
            </RoleCardWrap>
            <p className="waitlist-role-reassurance">{sectionB.footnote}</p>
          </div>
        )}

        <div
          id={fieldsId}
          className={`waitlist-fields-panel ${formRevealed ? "waitlist-fields-panel--open" : ""}`}
          aria-hidden={!formRevealed}
        >
          <div>
          {formRevealed && segment === "tester" ? (
            <RoleFields className="space-y-3.5">
              <label className="block space-y-1.5">
                <span className="waitlist-field-label">{sectionB.fields.tester.email}</span>
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="ledger-form-input waitlist-form-input"
                  placeholder={sectionB.fields.tester.emailPlaceholder}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="waitlist-field-label">{sectionB.fields.tester.name}</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ledger-form-input waitlist-form-input"
                />
              </label>
            </RoleFields>
          ) : null}
          {formRevealed && segment === "brand" ? (
            <RoleFields className="space-y-3.5">
              <label className="block space-y-1.5">
                <span className="waitlist-field-label">{sectionB.fields.brand.email}</span>
                <input
                  ref={emailInputRef}
                  type="email"
                  name="email"
                  autoComplete="work email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="ledger-form-input waitlist-form-input"
                  placeholder={sectionB.fields.brand.emailPlaceholder}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="waitlist-field-label">{sectionB.fields.brand.businessName}</span>
                <input
                  type="text"
                  name="company"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="ledger-form-input waitlist-form-input"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="waitlist-field-label">{sectionB.fields.brand.whatToTest}</span>
                <textarea
                  name="whatToTest"
                  rows={3}
                  value={whatToTest}
                  onChange={(e) => setWhatToTest(e.target.value)}
                  className="ledger-form-input waitlist-form-input min-h-[5rem] resize-y py-2.5"
                />
              </label>
            </RoleFields>
          ) : null}
          </div>
        </div>

        <label className="sr-only" aria-hidden>
          Website
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>

        {error ? (
          <p className="text-sm text-tf-danger" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={state === "loading" || !formRevealed || !segment}
          className="waitlist-cta-pill focus-tf"
        >
          <ChevronTripleRightIcon size={16} className="waitlist-cta-chevron shrink-0 opacity-70" aria-hidden />
          <span className="min-w-0 truncate">{submitLabel}</span>
          <ChevronTripleLeftIcon size={16} className="waitlist-cta-chevron shrink-0 opacity-70" aria-hidden />
        </button>
      </form>
    </div>
  );
}

function RoleCardWrap({ children }: { children: ReactNode }) {
  return <div className="waitlist-role-card-wrap">{children}</div>;
}

function RoleFields({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`waitlist-wizard-panel ${className}`}>{children}</div>;
}

const RoleCard = forwardRef<
  HTMLButtonElement,
  {
    segment: WaitlistSegmentInput;
    label: string;
    hint: string;
    primaryValue: string;
    secondaryValue: string;
    selected: boolean;
    onSelect: () => void;
  }
>(function RoleCard({ label, hint, primaryValue, secondaryValue, selected, onSelect }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`waitlist-role-card focus-tf ${selected ? "waitlist-role-card--selected" : ""}`}
    >
      <span className="waitlist-role-check" aria-hidden>
        {selected ? (
          <span className="waitlist-role-check-filled">
            <CheckIcon size={14} className="text-white" />
          </span>
        ) : (
          <span className="waitlist-role-check-empty" />
        )}
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="waitlist-role-title">{label}</span>
        <span className="waitlist-role-hint">{hint}</span>
      </span>
      <span className="waitlist-role-values shrink-0 text-right">
        <span className="waitlist-role-value-primary">{primaryValue}</span>
        <span className="waitlist-role-value-secondary">{secondaryValue}</span>
      </span>
    </button>
  );
});