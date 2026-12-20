"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { WaitlistReferralCapture } from "@/components/marketing/WaitlistReferralCapture";

/**
 * Scrolls to top on client-side route changes unless the URL carries a hash
 * anchor (e.g. /press#photography-heading). Re-mounts with `key={pathname}` so
 * `.tf-page-enter` runs once per destination; CSS is gated behind
 * `prefers-reduced-motion: no-preference` for an instant full-opacity paint.
 */
export function RoutePageShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const applyScroll = () => {
      const hash = window.location.hash;
      if (hash.length > 1) {
        const id = decodeURIComponent(hash.slice(1));
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ block: "start", behavior: "auto" });
          return;
        }
      }
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };

    const frame = window.requestAnimationFrame(applyScroll);
    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return (
    <div key={pathname} className="tf-page-enter min-w-0">
      <WaitlistReferralCapture />
      {children}
    </div>
  );
}