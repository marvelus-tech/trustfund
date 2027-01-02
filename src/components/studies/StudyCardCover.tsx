import Link from "next/link";

import { StudyCoverFallback } from "@/components/studies/StudyCoverFallback";
import type { StudyCoverKind } from "@/lib/study-card-types";

type Props = {
  href: string;
  title: string;
  kind: StudyCoverKind;
  studyId: string;
  imageUrl?: string;
  projectName: string;
};

export function StudyCardCover({
  href,
  title,
  kind,
  studyId,
  imageUrl,
  projectName,
}: Props) {
  return (
    <Link
      href={href}
      className="tf-study-cover focus-tf"
      tabIndex={-1}
      aria-hidden
    >
      {kind === "fallback" ? (
        <StudyCoverFallback studyId={studyId} />
      ) : imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt=""
          className={`h-full w-full ${kind === "profile" ? "object-contain p-6" : "object-cover"}`}
        />
      ) : null}
      <span className="sr-only">{title || projectName}</span>
    </Link>
  );
}