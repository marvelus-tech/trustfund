import type { StudyGoal, ProductType } from "./enums";
import { TEMPLATE_SEO } from "./template-page-seo";
import { STUDY_TEMPLATE_SCRIPTS, type StudyTemplateScript } from "./template-scripts";

export type TemplateDiagramId = "dex_swap" | "wallet_onboarding" | "blink_action" | "perps_entry";

export type TemplateTaskRow = {
  step: string;
  watchFor: string;
};

export type TemplateFaq = { question: string; answer: string };

export type TemplateSection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type TemplateComparison = {
  caption: string;
  headers: [string, string, string];
  rows: [string, string, string][];
};

export type TemplatePageContent = StudyTemplateScript & {
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  headline: string;
  hubTeaser: string;
  directAnswer: string;
  problem: string;
  benefits: string[];
  recruit: string[];
  sampleSize: string;
  method: string;
  measurements: string[];
  mistakes: string[];
  tasks: TemplateTaskRow[];
  sections: TemplateSection[];
  comparison?: TemplateComparison;
  faq: TemplateFaq[];
  relatedLinks: { href: string; label: string }[];
  plannerProduct: ProductType;
  plannerGoal: StudyGoal;
  diagram: TemplateDiagramId;
  plannerHref: string;
};

function plannerHref(product: ProductType, goal: StudyGoal): string {
  const params = new URLSearchParams({ product, goal });
  return `/tools/study-planner?${params.toString()}`;
}

export function getTemplatePageContent(slug: string): TemplatePageContent | undefined {
  const base = STUDY_TEMPLATE_SCRIPTS.find((t) => t.slug === slug);
  const seo = TEMPLATE_SEO[slug];
  if (!base || !seo) return undefined;
  return {
    ...base,
    ...seo,
    description: seo.metaDescription,
    plannerHref: plannerHref(seo.plannerProduct, seo.plannerGoal),
  };
}

export function allTemplatePageContent(): TemplatePageContent[] {
  return STUDY_TEMPLATE_SCRIPTS.map((t) => getTemplatePageContent(t.slug)!);
}