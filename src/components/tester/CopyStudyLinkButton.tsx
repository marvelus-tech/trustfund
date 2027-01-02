"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";

export function CopyStudyLinkButton() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className="tf-btn-secondary inline-flex min-h-11 items-center gap-2 rounded-sm text-sm"
    >
      <Link2 className="h-4 w-4" aria-hidden />
      {copied ? "Link copied" : "Copy link"}
    </button>
  );
}