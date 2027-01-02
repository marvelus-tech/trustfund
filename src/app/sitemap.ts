import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site";

const marketing = [
  "/",
  "/brand",
  "/tester",
  "/testers",
  "/how-it-works",
  "/money-map",
  "/press",
  "/guides",
  "/guides/solana-user-testing",
  "/guides/find-beta-testers-solana-app",
  "/guides/usertesting-alternatives-crypto",
  "/guides/how-many-usability-testers",
  "/tools/study-planner",
  "/templates/dex-swap-test-script",
  "/templates/wallet-onboarding-test-script",
  "/templates/blink-test-script",
  "/templates/perps-test-script",
  "/privacy",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return marketing.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
