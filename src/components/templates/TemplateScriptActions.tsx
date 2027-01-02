"use client";

import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

type Props = {
  script: string;
  plannerHref: string;
  compact?: boolean;
};

export function TemplateScriptActions({ script, plannerHref, compact = false }: Props) {
  const [copied, setCopied] = useState(false);

  const onCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  }, [script]);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <button type="button" className="tf-btn-secondary inline-flex gap-2 px-4" onClick={() => void onCopy()}>
        {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
        {copied ? "Copied" : "Copy script"}
      </button>
      <Link href={plannerHref} className="tf-btn-primary inline-flex justify-center px-5">
        {compact ? "Scope in study planner" : "Open study planner for this flow"}
      </Link>
    </div>
  );
}