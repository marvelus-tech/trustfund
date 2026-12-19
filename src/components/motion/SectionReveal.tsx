"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type RevealMode = "ssr" | "wait" | "in";

/**
 * Below-fold enter only. SSR and above-fold stay visible so a missing IO
 * never leaves a blank band. Reduced-motion skips the wait state.
 */
export function SectionReveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<RevealMode>("ssr");

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setMode("in");
      return;
    }

    const inView = node.getBoundingClientRect().top < window.innerHeight * 0.92;
    if (inView) {
      setMode("in");
      return;
    }

    setMode("wait");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setMode("in");
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" },
    );
    io.observe(node);
    const fallback = window.setTimeout(() => setMode("in"), 1800);
    return () => {
      io.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  const style: CSSProperties | undefined =
    mode === "in" && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined;

  const revealClass =
    mode === "wait" ? "tf-reveal-wait" : mode === "in" ? "tf-reveal-in" : "";

  return (
    <div ref={ref} className={`${revealClass} ${className}`.trim()} style={style}>
      {children}
    </div>
  );
}
