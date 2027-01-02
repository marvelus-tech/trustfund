"use client";

import { useEffect, useState } from "react";

import { canStartDesktopRecording } from "@/lib/browser";

type Props = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

/** Blocks children only when desktop recording is not supported. */
export function DesktopRecordingGate({ children, fallback }: Props) {
  const [check, setCheck] = useState<{ ok: boolean; reason?: string } | null>(null);

  useEffect(() => {
    setCheck(canStartDesktopRecording(navigator.userAgent));
  }, []);

  if (check === null) {
    return <p className="text-sm text-tf-muted">Checking device…</p>;
  }

  if (!check.ok) {
    return (
      fallback ?? (
        <div className="space-y-2 rounded-sm border border-tf-border bg-tf-subtle px-4 py-3 text-sm">
          <p className="font-medium text-tf-text">Desktop browser required</p>
          <p className="text-tf-muted">{check.reason}</p>
        </div>
      )
    );
  }

  return <>{children}</>;
}