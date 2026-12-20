"use client";

import { useEffect } from "react";

import {
  WAITLIST_REF_SESSION_KEY,
  normalizeReferralCode,
} from "@/lib/waitlist-referral-shared";

/** Persist ?ref= across waitlist wizard steps and persona landings. */
export function WaitlistReferralCapture() {
  useEffect(() => {
    const ref = normalizeReferralCode(new URLSearchParams(window.location.search).get("ref"));
    if (ref) {
      try {
        sessionStorage.setItem(WAITLIST_REF_SESSION_KEY, ref);
      } catch {
        // Private mode / blocked storage — referral still works if they submit in-session.
      }
    }
  }, []);

  return null;
}