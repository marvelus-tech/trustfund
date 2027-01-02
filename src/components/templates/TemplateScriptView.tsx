import Link from "next/link";

import type { TemplatePageContent } from "@/lib/study-planner/template-page-content";

import { TemplateFlowDiagram } from "./TemplateFlowDiagram";
import { TemplateScriptActions } from "./TemplateScriptActions";

export function TemplateScriptView({ content }: { content: TemplatePageContent }) {
  return (
    <article className="space-y-10 md:space-y-12">
      <header className="space-y-4">
        <p className="text-sm text-tf-ink-3">
          <Link href="/guides" className="text-tf-accent-dim hover:underline focus-tf">
            Guides
          </Link>
          <span className="mx-2 text-tf-line-strong">/</span>
          <Link href="/guides#script-templates" className="text-tf-accent-dim hover:underline focus-tf">
            Script templates
          </Link>
        </p>
        <h1 className="max-w-[20ch] text-pretty text-3xl font-medium tracking-[-0.03em] text-tf-ink md:text-[2.75rem] md:leading-[1.08]">
          {content.headline}
        </h1>
      </header>

      <section className="tf-panel-outer grid gap-2.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="tf-panel-raised space-y-4 p-5 md:p-6">
          <h2 className="text-lg font-medium text-tf-ink">Why run this study now?</h2>
          <p className="text-[1.0625rem] leading-relaxed text-tf-ink-2">{content.problem}</p>
          <ul className="space-y-2 text-[0.9375rem] leading-relaxed text-tf-ink">
            {content.benefits.map((b) => (
              <li key={b} className="flex gap-2 border-l-2 border-tf-accent-soft pl-3">
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <blockquote className="tf-panel-raised border-l-4 border-tf-accent p-5 text-[1.0625rem] leading-relaxed text-tf-ink">
            {content.directAnswer}
          </blockquote>
          <TemplateScriptActions script={content.script} plannerHref={content.plannerHref} compact />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)] lg:items-start">
        <TemplateFlowDiagram id={content.diagram} className="h-full" />
        <aside className="tf-panel-raised space-y-5 p-5">
          <div>
            <h2 className="text-base font-medium text-tf-ink">Who to recruit</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-tf-ink-2">
              {content.recruit.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-medium text-tf-ink">Sample size</h3>
            <p className="mt-2 text-sm leading-relaxed text-tf-ink-2">{content.sampleSize}</p>
          </div>
        </aside>
      </div>

      {content.sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id} className="max-w-[68ch] space-y-3">
          <h2 id={section.id} className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
            {section.heading}
          </h2>
          {section.paragraphs.map((p) => (
            <p key={p} className="text-[1.0625rem] leading-relaxed text-tf-ink-2">
              {p}
            </p>
          ))}
        </section>
      ))}

      <section aria-labelledby="method-heading" className="max-w-[68ch] space-y-3">
        <h2 id="method-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
          How should you run sessions with this script?
        </h2>
        <p className="text-[1.0625rem] leading-relaxed text-tf-ink-2">{content.method}</p>
      </section>

      <section aria-labelledby="measure-heading" className="space-y-4">
        <h2 id="measure-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
          What should you measure in the recordings?
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed text-tf-ink-2">
          {content.measurements.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      {content.comparison ? <ComparisonTable table={content.comparison} /> : null}

      <section aria-labelledby="mistakes-heading" className="space-y-4">
        <h2 id="mistakes-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
          What are common mistakes in {content.primaryKeyword} studies?
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed text-tf-ink-2">
          {content.mistakes.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tasks-heading" className="space-y-4">
        <h2 id="tasks-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
          What tasks and watch points should moderators use?
        </h2>
        <ol className="list-none divide-y divide-tf-line-on-white border border-tf-line-on-white bg-white">
          {content.tasks.map((row, i) => (
            <li key={row.step} className="grid gap-2 p-4 sm:grid-cols-[2rem_1fr] sm:gap-4 sm:p-5">
              <span
                className="flex h-7 w-7 items-center justify-center bg-tf-paper font-mono text-xs text-tf-ink-2 sm:mt-0.5"
                style={{ borderRadius: "var(--tf-radius-card)" }}
              >
                {i + 1}
              </span>
              <div className="min-w-0 space-y-1.5">
                <p className="font-medium text-tf-ink">{row.step}</p>
                <p className="text-sm leading-relaxed text-tf-ink-2">
                  <span className="font-medium text-tf-ink">Watch for: </span>
                  {row.watchFor}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq-heading" className="space-y-4">
        <h2 id="faq-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
          Frequently asked questions
        </h2>
        <dl className="space-y-5">
          {content.faq.map((item) => (
            <div key={item.question}>
              <dt className="font-medium text-tf-ink">{item.question}</dt>
              <dd className="mt-1.5 text-[1.0625rem] leading-relaxed text-tf-ink-2">{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section
        className="tf-panel-outer space-y-4 p-4 sm:p-5"
        aria-labelledby="script-block-heading"
      >
        <h2 id="script-block-heading" className="text-base font-medium text-tf-ink">
          Copy-ready moderator script
        </h2>
        <pre
          className="max-h-[24rem] overflow-auto whitespace-pre-wrap border border-tf-line-on-white bg-white p-4 font-mono text-sm leading-relaxed text-tf-ink"
          style={{ borderRadius: "var(--tf-radius-card)" }}
        >
          {content.script}
        </pre>
        <TemplateScriptActions script={content.script} plannerHref={content.plannerHref} />
      </section>

      <nav aria-labelledby="related-links" className="border-t border-tf-line pt-8">
        <h2 id="related-links" className="text-base font-medium text-tf-ink">
          Related resources
        </h2>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {content.relatedLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-tf-accent-dim underline decoration-1 underline-offset-2 focus-tf">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}

function ComparisonTable({
  table,
}: {
  table: NonNullable<TemplatePageContent["comparison"]>;
}) {
  return (
    <section aria-labelledby="compare-heading" className="space-y-3">
      <h2 id="compare-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
        {table.caption}
      </h2>
      <div className="overflow-x-auto border border-tf-line-on-white bg-white" style={{ borderRadius: "var(--tf-radius-card)" }}>
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-tf-line bg-tf-paper">
              {table.headers.map((h) => (
                <th key={h} className="px-4 py-3 font-medium text-tf-ink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join()} className="border-b border-tf-line-on-white last:border-0">
                {row.map((cell) => (
                  <td key={cell} className="px-4 py-3 align-top text-tf-ink-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}