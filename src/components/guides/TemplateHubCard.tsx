import Link from "next/link";

import type { GuideHubCard as GuideHubCardType } from "@/lib/guides/catalog";
import { getTemplatePageContent } from "@/lib/study-planner/template-page-content";

import { GuideHubCard } from "./GuideHubCard";

type Props = { card: GuideHubCardType };

export function TemplateHubCard({ card }: Props) {
  const slug = card.href.replace(/^\/templates\//, "");
  const content = getTemplatePageContent(slug);
  const teaser = content?.hubTeaser ?? card.description;

  return (
    <div className="flex h-full flex-col gap-3">
      <GuideHubCard card={{ ...card, description: teaser }} quietIcon />
      {content ? (
        <Link
          href={content.plannerHref}
          className="text-sm font-medium text-tf-accent-dim underline decoration-1 underline-offset-2 focus-tf"
        >
          Scope in study planner
        </Link>
      ) : null}
    </div>
  );
}