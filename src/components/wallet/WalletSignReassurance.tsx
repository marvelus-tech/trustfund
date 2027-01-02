"use client";

import { Ban, CircleDollarSign, Lock, ShieldCheck } from "lucide-react";

type WalletSignReassuranceProps = {
  className?: string;
};

/** Near connect / sign actions: confident copy that message signing is not a transaction. */
export function WalletConnectReassurance({ className = "" }: WalletSignReassuranceProps) {
  return (
    <p
      className={`flex items-start gap-2.5 text-sm leading-snug text-tf-muted ${className}`.trim()}
    >
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-tf-success/10 text-tf-success"
        aria-hidden
      >
        <ShieldCheck className="h-4 w-4" strokeWidth={2} />
      </span>
      <span className="text-pretty text-tf-ink-2">
        Free and safe. Signing only proves you own this wallet. It is not a transaction and cannot move
        funds.
      </span>
    </p>
  );
}

const SIGN_POINTS = [
  { Icon: Ban, label: "No transaction" },
  { Icon: CircleDollarSign, label: "No fees" },
  { Icon: Lock, label: "No access to your funds" },
] as const;

type WalletSignExplainerProps = WalletSignReassuranceProps & {
  /** Stacked rows (sign-in card) vs responsive grid (marketing forms). */
  layout?: "rows" | "grid";
};

/** What wallet message signing does (not a chain transaction). */
export function WalletSignExplainer({ className = "", layout = "grid" }: WalletSignExplainerProps) {
  const listClass =
    layout === "rows"
      ? `flex flex-col gap-2 ${className}`.trim()
      : `grid grid-cols-1 gap-2 sm:grid-cols-3 ${className}`.trim();

  const itemClass =
    layout === "rows"
      ? "flex items-center gap-3 rounded-[2px] border border-tf-border/80 bg-tf-band/60 px-3 py-2.5 text-left text-sm font-medium text-tf-ink-2"
      : "flex items-center gap-2 rounded-[2px] border border-tf-border/80 bg-tf-band/80 px-3 py-2.5 text-sm font-medium text-tf-ink-2";

  return (
    <ul className={listClass} aria-label="What wallet signing does">
      {SIGN_POINTS.map(({ Icon, label }) => (
        <li key={label} className={itemClass}>
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-tf-surface text-tf-accent"
            aria-hidden
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={2} />
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}