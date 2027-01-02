import { SITE_NAME, SITE_URL } from "@/lib/site";

import type { TemplatePageContent } from "./template-page-content";

export function templatePageJsonLd(content: TemplatePageContent) {
  const url = `${SITE_URL}/templates/${content.slug}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Guides", item: `${SITE_URL}/guides` },
      { "@type": "ListItem", position: 2, name: "Script templates", item: `${SITE_URL}/guides#script-templates` },
      { "@type": "ListItem", position: 3, name: content.title, item: url },
    ],
  };

  const article = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: content.seoTitle,
    description: content.metaDescription,
    url,
    mainEntityOfPage: url,
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
  };

  const howTo = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: content.title,
    description: content.directAnswer,
    step: content.tasks.map((t, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: t.step,
      text: t.watchFor,
    })),
  };

  const faq =
    content.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: content.faq.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }
      : null;

  return [breadcrumb, article, howTo, ...(faq ? [faq] : [])];
}