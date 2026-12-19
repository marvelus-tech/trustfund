import Link from "next/link";

const stories = [
  {
    title: "One study, one vault token account",
    body: "Budgets sit in a program-controlled USDC account for that study ID. Other brands cannot spend it. Funded studies expose an explorer link.",
    href: "/how-it-works#money-map",
    cta: "Money map",
  },
  {
    title: "Platform cut only when you pay a tester",
    body: "Deposits into a vault are not marked up. The fee is a line item on approved payout, the same moment USDC leaves the vault.",
    href: "/brand",
    cta: "Brand fees",
  },
  {
    title: "No invented logos",
    body: "We will not paint a wall of brands we have not contracted. Case studies go here when they exist. Until then, verify the program yourself.",
    href: "/press",
    cta: "Press kit",
  },
] as const;

/** Proof you can check: not a fake logo strip. */
export function HonestSocialProof() {
  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-3">
        <p className="tf-section-label">What we can show</p>
        <h2 id="trust-heading" className="text-2xl font-medium tracking-tight text-tf-text">
          Proof without a fake customer wall
        </h2>
        <p className="text-pretty text-tf-muted">
          Partner logos wait on real contracts. These are product facts you can inspect today.
        </p>
      </div>
      <ul className="divide-y divide-tf-border border-y border-tf-border">
        {stories.map((story) => (
          <li
            key={story.title}
            className="flex flex-col gap-3 py-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10"
          >
            <div className="space-y-2">
              <h3 className="text-base font-medium text-tf-text">{story.title}</h3>
              <p className="max-w-xl text-sm text-pretty text-tf-muted">{story.body}</p>
            </div>
            <Link
              href={story.href}
              className="shrink-0 text-sm text-tf-link hover:text-tf-accent-dim focus-tf rounded"
            >
              {story.cta}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
