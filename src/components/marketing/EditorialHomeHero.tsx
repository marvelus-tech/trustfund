import Image from "next/image";
import Link from "next/link";

import { HeroProductTiles } from "@/components/marketing/HeroProductTiles";
import { LandingCtaPanel } from "@/components/marketing/LandingCtaPanel";
import { prelaunchHero, teamAnalyticsPain } from "@/lib/marketing/team-outcomes-copy";

/** Ondo-forward light hero: editorial photo, display type, honest product tiles below. */
export function EditorialHomeHero() {
  return (
    <section
      className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen pb-10"
      aria-labelledby="home-hero-heading"
    >
      <div className="relative min-h-[min(72vh,640px)] w-full overflow-hidden sm:min-h-[min(78vh,720px)]">
        <Image
          src="/marketing/hero-editorial.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
          aria-hidden
        />
        <div className="editorial-hero__scrim pointer-events-none absolute inset-0" aria-hidden />
        <div className="editorial-hero__grain pointer-events-none absolute inset-0 z-[1]" aria-hidden />

        <div className="relative z-[2] mx-auto flex min-h-[min(72vh,640px)] max-w-6xl flex-col justify-end px-4 pb-28 pt-24 sm:min-h-[min(78vh,720px)] sm:pb-32 sm:pt-28">
          <div className="landing-reveal max-w-2xl space-y-6">
            <p className="editorial-hero__label">Solana-native · USDC · Per-study vaults</p>
            <h1
              id="home-hero-heading"
              className="editorial-hero__headline text-balance text-4xl leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.35rem]"
            >
              {prelaunchHero.headline}
            </h1>
            <p className="max-w-xl text-pretty text-lg text-white/88">{teamAnalyticsPain}</p>
            <p className="max-w-xl text-pretty text-base text-white/75">{prelaunchHero.subhead}</p>
            <div className="flex flex-wrap items-center gap-3">
              <Link href="/brand" className="tf-btn-primary focus-tf">
                Run a study
              </Link>
              <Link
                href="/tester"
                className="editorial-hero__btn-secondary focus-tf inline-flex items-center justify-center rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
              >
                Explore studies
              </Link>
              <Link
                href="/how-it-works"
                className="rounded px-1 text-sm text-white/80 hover:text-white focus-tf"
              >
                How it works
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-[3] mx-auto -mt-20 max-w-6xl px-4 sm:-mt-24">
        <div className="landing-reveal landing-reveal-delay space-y-6">
          <HeroProductTiles />
          <div className="max-w-xl">
            <LandingCtaPanel />
          </div>
        </div>
      </div>
    </section>
  );
}