"use client";

import { useEffect, useState } from "react";

import { canStartDesktopRecording } from "@/lib/browser";

type Props = {
  children: React.ReactNode;
};

export function BrowserGate({ children }: Props) {
  const [check, setCheck] = useState<{ ok: boolean; reason?: string } | null>(null);

  useEffect(() => {
    setCheck(canStartDesktopRecording(navigator.userAgent));
  }, []);

  if (check === null) {
    return <p className="text-tf-muted">Checking browser…</p>;
  }

  if (!check.ok) {
    return (
      <div className="tf-card space-y-3 border-tf-danger/40">
        <h2 className="text-lg font-semibold text-tf-danger">Browser not supported</h2>
        <p className="text-sm">{check.reason}</p>
        <p className="text-sm text-tf-muted">
          nTrust records screen and microphone in supported desktop browsers only.
          Safari support is on the roadmap after we validate a stable capture path.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}