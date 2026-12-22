import type { ReactNode } from "react";

type LedgerEyebrowProps = {
  children: ReactNode;
  className?: string;
};

/** Shared pre-launch section kicker (label only, no index numerals). */
export function LedgerEyebrow({ children, className }: LedgerEyebrowProps) {
  const classes = ["ledger-eyebrow", className].filter(Boolean).join(" ");
  return <p className={classes}>{children}</p>;
}