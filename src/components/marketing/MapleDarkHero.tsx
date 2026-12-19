import Link from "next/link";

import { HeroAmbientField } from "@/components/marketing/HeroAmbientField";
import { LandingCtaPanel } from "@/components/marketing/LandingCtaPanel";
import { ProductHeroMock } from "@/components/marketing/ProductHeroMock";

export function MapleDarkHero() {
  return (
    <section
      className="maple-hero relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden"
      aria-labelledby="home-hero-heading"
    >
      <div className="maple-hero__backdrop absolute inset-0" aria-hidden />
      <HeroAmbientField />
      <div className="maple-hero__grain pointer-events-none absolute inset-0 z-[1]" aria-hidden />

      <div className="relative z-[2] mx-auto max-w-6xl px-4 pb-16 pt-10 sm:pb-20 sm:pt-14 lg:pb-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-14">
          <div className="landing-reveal min-w-0 space-y-6">
            <p className="maple-hero__label">Solana-native · USDC · Per-study vaults</p>
            <h1
              id="home-hero-heading"
              className="maple-hero__headline max-w-xl text-balance text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.25rem]"
            >
              User research money that stays in its lane.
            </h1>
            <p className="max-w-lg text-pretty text-lg text-[var(--maple-muted)]">
              Trust Fund is a two-sided market for unmoderated remote tests. Brands lock study
              budgets in isolated vaults. Testers ship screen and mic recordings and earn USDC when
              you approve.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/brand/studies/new" className="maple-hero__btn-primary focus-tf">
                Post a study
              </Link>
              <Link href="/tester" className="maple-hero__btn-secondary focus-tf">
                Explore studies
              </Link>
              <Link
                href="/how-it-works"
                className="rounded px-1 text-sm text-[var(--maple-link)] hover:text-white focus-tf"
              >
                How it works
              </Link>
            </div>
          </div>
          <div className="landing-reveal landing-reveal-delay space-y-5">
            <ProductHeroMock variant="onDark" />
            <div className="maple-hero__cta-panel">
              <LandingCtaPanel />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}