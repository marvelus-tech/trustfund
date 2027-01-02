import type { GuideHubCard as GuideHubCardType } from "@/lib/guides/catalog";
import { getTemplatePageContent } from "@/lib/study-planner/template-page-content";

import { GuideHubCard } from "./GuideHubCard";

type Props = { card: GuideHubCardType };

export function TemplateHubCard({ card }: Props) {
  const slug = card.href.replace(/^\/templates\//, "");
  const content = getTemplatePageContent(slug);
  const teaser = content?.hubTeaser ?? card.description;

  return <GuideHubCard card={{ ...card, description: teaser }} quietIcon />;
}