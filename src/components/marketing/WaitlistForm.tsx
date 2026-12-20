"use client";

import { useState } from "react";

import { prelaunchHome } from "@/lib/marketing/prelaunch-copy";
import type { WaitlistSegmentInput } from "@/lib/waitlist-schema";

const { sectionB } = prelaunchHome;

type FormState = "idle" | "loading" | "success" | "error";

export function WaitlistForm({ defaultSegment = "tester" }: { defaultSegment?: WaitlistSegmentInput }) {
  const [segment, setSegment] = useState<WaitlistSegmentInput>(defaultSegment);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<FormState>("idle");
  const [error, setError] = useState<string | null>(null);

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

    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          segment,
          name: name.trim() || undefined,
          company: company.trim() || undefined,
          website,
          source: "prelaunch-home",
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState("error");
        setError(data.error ?? "Could not save your spot. Try again.");
        return;
      }
      setState("success");
    } catch {
      setState("error");
      setError("Network error. Check your connection and try again.");
    }
  }

  if (state === "success") {
    return (
      <div
        className="rounded-2xl border border-tf-accent/30 bg-tf-accent/5 p-6"
        role="status"
        aria-live="polite"
      >
        <p className="text-lg font-medium text-tf-text">{sectionB.successTitle}</p>
        <p className="mt-2 text-sm text-tf-muted">
          We will email you at <span className="font-medium text-tf-text">{email.trim()}</span>.{" "}
          {segment === "brand" ? sectionB.successBodyBrand : sectionB.successBodyTester}
        </p>
      </div>
    );
  }

  return (
    <form
      id="waitlist"
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-tf-border bg-tf-bg p-6 shadow-sm sm:p-8"
      noValidate
    >
      <div className="space-y-2">
        <p className="tf-section-label">{sectionB.kicker}</p>
        <fieldset>
          <legend className="sr-only">I am joining as</legend>
          <div className="flex flex-wrap gap-2">
            <SegmentToggle
              active={segment === "tester"}
              onClick={() => setSegment("tester")}
              label={sectionB.tabs.tester.label}
              hint={sectionB.tabs.tester.hint}
            />
            <SegmentToggle
              active={segment === "brand"}
              onClick={() => setSegment("brand")}
              label={sectionB.tabs.brand.label}
              hint={sectionB.tabs.brand.hint}
            />
          </div>
        </fieldset>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1.5 sm:col-span-2">
          <span className="text-sm font-medium text-tf-text">Email</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm text-tf-text shadow-sm focus-tf"
            placeholder="you@company.com"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium text-tf-text">Name (optional)</span>
          <input
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm text-tf-text shadow-sm focus-tf"
          />
        </label>
        {segment === "brand" ? (
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-tf-text">Company (optional)</span>
            <input
              type="text"
              name="company"
              autoComplete="organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full rounded-lg border border-tf-border bg-white px-3 py-2.5 text-sm text-tf-text shadow-sm focus-tf"
            />
          </label>
        ) : (
          <div className="hidden sm:block" aria-hidden />
        )}
      </div>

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
        className="tf-btn-primary focus-tf w-full sm:w-auto disabled:opacity-60"
      >
        {state === "loading" ? "Saving…" : sectionB.submitLabel}
      </button>
      <p className="text-xs text-tf-muted">{sectionB.footnote}</p>
    </form>
  );
}

function SegmentToggle({
  active,
  onClick,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-xl border px-4 py-3 text-left transition-colors focus-tf ${
        active
          ? "border-tf-accent bg-tf-accent/10 text-tf-text"
          : "border-tf-border bg-white text-tf-muted hover:border-tf-accent/40"
      }`}
    >
      <span className="block text-sm font-medium">{label}</span>
      <span className="block text-xs opacity-80">{hint}</span>
    </button>
  );
}