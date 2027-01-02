import { LedgerFrame } from "@/components/marketing/ledger/LedgerFrame";
import { isWaitlistMode } from "@/lib/launch";

/** Align study list chrome with SiteHeader grid (ledger frame in waitlist, max-w-6xl when live). */
export function StudyListLayout({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const shell = `space-y-6 pb-10 pt-4 ${className}`.trim();
  if (isWaitlistMode()) {
    return <LedgerFrame className={shell}>{children}</LedgerFrame>;
  }
  return <div className={`mx-auto w-full max-w-6xl ${shell}`}>{children}</div>;
}