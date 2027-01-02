import Link from "next/link";

import type { TemplatePageContent } from "@/lib/study-planner/template-page-content";

import { TemplateFlowDiagram } from "./TemplateFlowDiagram";
import { TemplateScriptActions } from "./TemplateScriptActions";

export function TemplateScriptView({ content }: { content: TemplatePageContent }) {
  const toc = buildToc(content);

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
        <h1 className="max-w-[22ch] text-pretty text-3xl font-medium tracking-[-0.03em] text-tf-ink md:text-[2.75rem] md:leading-[1.08]">
          {content.headline}
        </h1>
      </header>

      <section className="tf-panel-outer grid gap-2.5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
        <div className="tf-panel-raised space-y-4 p-5 md:p-6">
          <h2 className="text-lg font-medium text-tf-ink">Why run this study now?</h2>
          <p className="text-[1.0625rem] leading-relaxed text-tf-ink-2">{content.problem}</p>
          <ul className="grid gap-2 sm:grid-cols-1">
            {content.benefits.map((b) => (
              <li
                key={b}
                className="rounded-[var(--tf-radius-card)] border border-tf-line-on-white bg-tf-paper px-3 py-2.5 text-[0.9375rem] leading-relaxed text-tf-ink"
              >
                {b}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-4">
          <div className="tf-panel-raised p-5">
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-tf-ink-3">The short answer</p>
            <p className="mt-2 text-[1.0625rem] leading-relaxed text-tf-ink">{content.directAnswer}</p>
          </div>
          <TemplateScriptActions script={content.script} plannerHref={content.plannerHref} compact />
        </div>
      </section>

      <TemplateFlowDiagram id={content.diagram} />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,15rem)] lg:items-start lg:gap-12">
        <div className="min-w-0 space-y-10 md:space-y-12">
          {content.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={section.id} className="scroll-mt-24 space-y-3">
              <h2 className="text-xl font-medium tracking-[-0.02em] text-tf-ink">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-[1.0625rem] leading-relaxed text-tf-ink-2">
                  {p}
                </p>
              ))}
            </section>
          ))}

          <section id="method" aria-labelledby="method-heading" className="scroll-mt-24 space-y-3">
            <h2 id="method-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
              How should you run sessions with this script?
            </h2>
            <p className="text-[1.0625rem] leading-relaxed text-tf-ink-2">{content.method}</p>
          </section>

          <section id="measure" aria-labelledby="measure-heading" className="scroll-mt-24 space-y-4">
            <h2 id="measure-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
              What should you measure in the recordings?
            </h2>
            <ul className="list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed text-tf-ink-2">
              {content.measurements.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>

          {content.comparison ? (
            <div id="compare" className="scroll-mt-24">
              <ComparisonTable table={content.comparison} />
            </div>
          ) : null}

          <section id="mistakes" aria-labelledby="mistakes-heading" className="scroll-mt-24 space-y-4">
            <h2 id="mistakes-heading" className="text-xl font-medium tracking-[-0.02em] text-tf-ink">
              What are common mistakes in {content.primaryKeyword} studies?
            </h2>
            <ul className="list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed text-tf-ink-2">
              {content.mistakes.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </section>

          <section id="tasks" aria-labelledby="tasks-heading" className="scroll-mt-24 space-y-4">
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

          <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 space-y-4">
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
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-4">
            <nav aria-labelledby="template-toc" className="tf-panel-raised p-4">
              <h2 id="template-toc" className="text-sm font-medium text-tf-ink">
                On this page
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="text-tf-ink-2 hover:text-tf-accent-dim focus-tf">
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <Link href={content.plannerHref} className="tf-btn-primary block text-center">
              Scope in study planner
            </Link>
          </div>
        </aside>
      </div>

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

function buildToc(content: TemplatePageContent): { id: string; label: string }[] {
  const items = content.sections.map((s) => ({ id: s.id, label: s.heading.replace(/\?$/, "") }));
  items.push({ id: "method", label: "Run sessions" });
  items.push({ id: "measure", label: "What to measure" });
  if (content.comparison) items.push({ id: "compare", label: "Compare methods" });
  items.push({ id: "mistakes", label: "Common mistakes" });
  items.push({ id: "tasks", label: "Tasks and watch points" });
  items.push({ id: "faq", label: "FAQ" });
  return items;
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
      <h3 className="sr-only">Comparison rows</h3>
      <ul className="space-y-3 md:hidden">
        {table.rows.map((row) => (
          <li
            key={row.join()}
            className="space-y-2 border border-tf-line-on-white bg-white p-4 text-sm"
            style={{ borderRadius: "var(--tf-radius-card)" }}
          >
            <p className="font-medium text-tf-ink">{row[0]}</p>
            <p className="text-tf-ink-2">
              <span className="font-medium text-tf-ink">Best for: </span>
              {row[1]}
            </p>
            <p className="text-tf-ink-2">
              <span className="font-medium text-tf-ink">Tradeoff: </span>
              {row[2]}
            </p>
          </li>
        ))}
      </ul>
      <div className="hidden overflow-x-auto md:block">
        <table
          className="w-full border-collapse text-left text-sm"
          style={{ borderRadius: "var(--tf-radius-card)" }}
        >
          <thead>
            <tr className="border border-tf-line-on-white bg-tf-paper">
              {table.headers.map((h) => (
                <th key={h} className="px-4 py-3 font-medium text-tf-ink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.join()} className="border border-tf-line-on-white border-t-0 bg-white">
                {row.map((cell) => (
                  <td key={cell} className="border-t border-tf-line-on-white px-4 py-3 align-top text-tf-ink-2">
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