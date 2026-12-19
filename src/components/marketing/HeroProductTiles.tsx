import Link from "next/link";

const tiles = [
  {
    kicker: "Brands",
    title: "Fund a study vault",
    body: "Move USDC from your wallet into an on-chain vault scoped to one study. No pooled treasury or omnibus hot wallet.",
    fact: "Explorer-verifiable PDA",
    href: "/brand/studies/new",
    cta: "Post a study",
  },
  {
    kicker: "Testers",
    title: "Record the session",
    body: "Connect Phantom or Solflare, capture screen and microphone, and walk through the brand prototype or live URL.",
    fact: "Self-custody wallet",
    href: "/tester",
    cta: "Explore studies",
  },
  {
    kicker: "Brands",
    title: "Approve payout",
    body: "Review submissions in the app. Approved recordings release USDC from that study vault to the tester. Platform fee on payout only.",
    fact: "Fee on payout, not deposit",
    href: "/how-it-works#money-map",
    cta: "Money map",
  },
] as const;

/** Ondo-style honest product tiles (no invented TVL). */
export function HeroProductTiles() {
  return (
    <div className="grid gap-4 md:grid-cols-3 md:gap-5">
      {tiles.map((tile) => (
        <article
          key={tile.title}
          className="flex flex-col gap-4 rounded-2xl border border-tf-border bg-tf-surface p-6 shadow-[0_12px_40px_rgba(15,20,25,0.06)]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-tf-border pb-4">
            <p className="tf-section-label">{tile.kicker}</p>
            <span className="rounded-full border border-tf-accent/25 bg-tf-accent/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-tf-accent">
              {tile.fact}
            </span>
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-medium tracking-tight text-tf-text">{tile.title}</h2>
            <p className="text-sm text-pretty text-tf-muted">{tile.body}</p>
          </div>
          <Link href={tile.href} className="mt-auto text-sm font-medium text-tf-link hover:text-tf-accent-dim focus-tf rounded w-fit">
            {tile.cta} →
          </Link>
        </article>
      ))}
    </div>
  );
}