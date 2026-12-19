/** Stripe-style quote. Labeled illustrative: we have no contracted testimonials yet. */
export function IllustrativeQuote() {
  return (
    <figure className="mx-auto max-w-3xl space-y-5">
      <p className="tf-section-label">Illustrative quote</p>
      <blockquote>
        <p className="text-pretty text-2xl font-medium leading-snug tracking-tight text-tf-text sm:text-[1.75rem]">
          Show me the vault on an explorer, not a spreadsheet of what you promise to pay.
        </p>
      </blockquote>
      <figcaption className="max-w-xl text-sm text-pretty text-tf-muted">
        Composite of the question brands ask before funding a study. This is not a customer
        testimonial.
      </figcaption>
    </figure>
  );
}
