import type { ReactNode } from "react";

export function LedgerFrame({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "header" | "footer";
}) {
  return <Tag className={`ledger-frame ${className}`.trim()}>{children}</Tag>;
}