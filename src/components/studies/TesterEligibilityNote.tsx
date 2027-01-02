"use client";

import { Monitor } from "lucide-react";
import { useEffect, useState } from "react";

import { isMobileUserAgent } from "@/lib/browser";
import type { TesterStudyCardDto } from "@/lib/study-card-types";

/** Shown only on narrow viewports when desktop recording is required. */
export function TesterEligibilityNote({
  eligibility,
}: {
  eligibility: TesterStudyCardDto["eligibility"];
}) {
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent;
    const narrow = window.matchMedia("(max-width: 767px)").matches;
    setMobile(isMobileUserAgent(ua) || narrow);
  }, []);

  if (eligibility.key !== "desktop_required" || !mobile) {
    return null;
  }

  return (
    <p className="mb-3 flex items-center gap-2 text-[13px] text-[#4a515b]">
      <span className="inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-sm bg-[#f1f0eb] text-tf-text">
        <Monitor className="h-3.5 w-3.5" aria-hidden />
      </span>
      {eligibility.label}
    </p>
  );
}