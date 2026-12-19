import type { Metadata } from "next";
import Link from "next/link";

import { descriptions, pageMeta } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Press kit",
  description: descriptions.press,
  path: "/press",
});

const tokens = [
  { name: "Canvas", value: "#FFFFFF", role: "Page background" },
  { name: "Ink", value: "#0F1419", role: "Primary text" },
  { name: "USDC blue", value: "#2775CA", role: "Links and primary CTA" },
  { name: "Muted", value: "#6B727B", role: "Secondary text" },
  { name: "Solana badge", value: "#0D9B6A", role: "Cluster chip only" },
] as const;

const boilerplate =
  "Trust Fund is a Solana marketplace for unmoderated remote usability tests. Brands lock study budgets in isolated USDC vaults. Testers record screen and microphone sessions in desktop Chrome and earn USDC when a brand approves. The platform fee is taken on payout, not on deposit. There is no email-first signup: a wallet session is the account.";

export default function PressPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-16 pb-4">
      <header className="space-y-4">
        <p className="tf-section-label">Press</p>
        <h1 className="text-4xl font-medium leading-[1.1] tracking-tight text-tf-text sm:text-5xl">
          Name, colors, and copy you can reprint.
        </h1>
        <p className="max-w-xl text-pretty text-lg text-tf-muted">
          Light theme, USDC blue, no fake logos. If a lockup is not on this page, do not invent one.
        </p>
      </header>

      <section className="space-y-4" aria-labelledby="name-heading">
        <h2 id="name-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Name
        </h2>
        <p className="text-pretty text-tf-muted">
          <strong className="font-medium text-tf-text">Trust Fund</strong> (two words). Not TrustFund,
          not Trustfund in headlines. The GitHub repo is <span className="font-mono text-sm">trustfund</span>.
        </p>
        <div className="rounded-xl border border-tf-border bg-tf-subtle px-6 py-10">
          <p className="text-balance text-4xl font-medium tracking-tight text-tf-text">Trust Fund</p>
          <p className="mt-2 text-sm text-tf-muted">Wordmark is type, the typeface Geist, weight 500.</p>
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="boilerplate-heading">
        <h2 id="boilerplate-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Boilerplate
        </h2>
        <p className="text-pretty text-tf-muted">{boilerplate}</p>
        <p className="text-sm text-tf-muted">
          Site:{" "}
          <a href={SITE_URL} className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
            {SITE_URL.replace(/^https:\/\//, "")}
          </a>
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="colors-heading">
        <h2 id="colors-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Colors
        </h2>
        <ul className="divide-y divide-tf-border border-y border-tf-border">
          {tokens.map((token) => (
            <li key={token.value} className="flex items-center gap-4 py-4">
              <span
                className="h-10 w-10 shrink-0 rounded-md border border-tf-border"
                style={{ background: token.value }}
                aria-hidden
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-tf-text">{token.name}</p>
                <p className="text-sm text-tf-muted">{token.role}</p>
              </div>
              <code className="font-mono text-xs text-tf-muted">{token.value}</code>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4" aria-labelledby="photography-heading">
        <h2 id="photography-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Home hero photography
        </h2>
        <p className="text-pretty text-tf-muted">
          The marketing home hero uses a wide editorial photograph of a diverse small team
          collaborating with laptops, phones, and tablets in a warm modern workspace. File:{" "}
          <span className="font-mono text-sm">public/marketing/hero-editorial.jpg</span>.
        </p>
        <p className="text-pretty text-sm text-tf-muted">
          <strong className="font-medium text-tf-text">Provenance:</strong> generated for Trust Fund
          (Cursor image generation, Dec 2026) from an art brief: hyper-realistic, healthy startup,
          no third-party logos on devices. Do not crop into testimonial faces or imply endorsements.
          Replace only with a new asset listed here.
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="social-heading">
        <h2 id="social-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Social cards
        </h2>
        <p className="text-pretty text-tf-muted">
          Open Graph and Twitter images are generated from the live site: white canvas, USDC-blue
          baseline, no partner logos. The home hero photo is separate from OG art.
        </p>
        <p className="text-sm">
          <a
            href="/opengraph-image"
            className="text-tf-link hover:text-tf-accent-dim focus-tf rounded"
          >
            Default OG image
          </a>
          <span className="mx-2 text-tf-border-strong">·</span>
          <a
            href="/press/opengraph-image"
            className="text-tf-link hover:text-tf-accent-dim focus-tf rounded"
          >
            Press OG image
          </a>
        </p>
      </section>

      <section className="space-y-4" aria-labelledby="dont-heading">
        <h2 id="dont-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Do not
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-tf-muted">
          <li>Add partner logos we have not contracted.</li>
          <li>Quote users as testimonials unless the quote is labeled illustrative, as on the home page.</li>
          <li>Swap the canvas to near-black for marketing screenshots. Light is the brand.</li>
          <li>Use purple glow, gradient headlines, or emoji as decoration.</li>
        </ul>
      </section>

      <p className="text-sm text-tf-muted">
        Product questions:{" "}
        <Link href="/how-it-works" className="text-tf-link hover:text-tf-accent-dim focus-tf rounded">
          how it works
        </Link>
        . Source:{" "}
        <a
          href="https://github.com/marvelus-tech/trustfund"
          className="text-tf-link hover:text-tf-accent-dim focus-tf rounded"
        >
          marvelus-tech/trustfund
        </a>
        .
      </p>
    </article>
  );
}
