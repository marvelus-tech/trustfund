import type { Metadata } from "next";

import { SITE_NAME, SITE_URL } from "@/lib/site";

/** Auth and app surfaces: listed in robots.txt and tagged noindex. */
export const AUTH_ROBOTS = { index: false, follow: false } as const;

/** Unique 150-160 character descriptions (SEO audit). */
export const descriptions = {
  layout:
    "nTrust is a Solana marketplace for unmoderated usability tests. Brands lock USDC in per-study vaults; testers record sessions and get paid on approval.",
  home: "See where Solana users get stuck on your product. nTrust launches 18 January 2027 at 8:00 AM ET. Join the waitlist for USDC usability studies with per-study vaults on Solana.",
  brand:
    "Run Solana usability studies with wallet-native testers. Set tasks, watch recordings, and approve sessions before USDC moves. Plain USDC pricing per approved session and study packs.",
  tester:
    "Earn USDC for Solana usability studies. Record desktop Chrome sessions with screen and microphone, keep self-custody, and get paid when brands approve.",
  testersLanding:
    "Get paid to test apps on Solana. Join nTrust for paid user testing and web3 beta tester work: crypto testing jobs that pay USDC when brands approve your session.",
  howItWorks:
    "How nTrust holds plain USDC per study on Solana: testers receive the full listed payout on approval and brands pay a buyer-side platform fee on top, not from tester earnings.",
  press:
    "Press kit for nTrust: product boilerplate, light-theme color tokens, wordmark usage, and downloadable social images for USDC studies on Solana chain.",
  feed: "Browse open USDC usability studies on Solana. Filter by category, compare payouts and duration, then start a desktop Chrome recording session on a study.",
  reviews:
    "Approve or reject tester recordings in your brand review queue. Preview tester payout, buyer-side platform fee, and total vault debit before you approve on Solana.",
  reviewDetail:
    "Watch a tester recording, check duration and capture rules, then approve a USDC payout from the study vault or reject the session with written reason.",
  dashboard:
    "Choose a nTrust role after wallet sign-in. Open the brand dashboard to post studies or the tester feed to record sessions and earn USDC on Solana.",
  brandDashboard:
    "Manage funded usability studies, track vault deposits, and open the review queue to approve tester recordings and on-chain USDC payouts from each vault.",
  newStudy:
    "Create a remote usability study, set USDC payout and slots, then fund an isolated Solana vault before testers can record sessions for your live product.",
  brandStudy:
    "Fund this usability study vault, inspect Solana explorer links, and review submitted recordings before approving USDC payouts to testers from the vault.",
  submissions:
    "Track your nTrust recordings: pending brand review, approved USDC payouts with explorer links, and rejected sessions listed together in one place.",
  record:
    "Record a desktop Chrome usability session with screen and microphone, then upload it for brand review and a USDC payout from that study vault on Solana.",
  studyDetail:
    "Open this nTrust usability study: payout, duration, vault balance, and recording requirements before you accept and capture a screen-and-mic session.",
  studyPlannerGuide:
    "Run remote Solana usability tests with vetted users: sample size, screeners, recordings, and how to read results before funding a USDC study.",
  studyPlannerTool:
    "Free Solana study planner: scope tasks, estimate all-in USDC budgets, and open a pre-filled brand waitlist handoff link.",
  privacy:
    "nTrust privacy policy for the waitlist, Study Planner MCP tools, minimal telemetry, and UTM attribution on brand signups.",
} as const;

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  index?: boolean;
}): Metadata {
  const canonicalPath = opts.path.startsWith("/") ? opts.path : `/${opts.path}`;
  const url = canonicalPath === "/" ? SITE_URL : `${SITE_URL}${canonicalPath}`;
  const ogTitle = opts.absoluteTitle ? opts.title : `${opts.title} | ${SITE_NAME}`;

  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    alternates: { canonical: canonicalPath },
    robots: opts.index === false ? AUTH_ROBOTS : undefined,
    openGraph: {
      title: ogTitle,
      description: opts.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
      images: [
        {
          url:
            canonicalPath === "/press" ? "/press/opengraph-image" : "/opengraph-image",
          width: 1200,
          height: 630,
          alt: ogTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: opts.description,
      images: [
        canonicalPath === "/press" ? "/press/opengraph-image" : "/opengraph-image",
      ],
    },
  };
}
