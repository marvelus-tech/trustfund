import Link from "next/link";

import type { StudyCoverKind } from "@/lib/study-card-types";

type Props = {
  href: string;
  title: string;
  kind: StudyCoverKind;
  imageUrl: string;
  projectName: string;
};

export function StudyCardCover({ href, title, kind, imageUrl, projectName }: Props) {
  const isProfile = kind === "profile";

  return (
    <Link
      href={href}
      className="tf-study-cover focus-tf"
      tabIndex={-1}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt=""
        className={`h-full w-full ${isProfile ? "object-contain p-6" : "object-cover"}`}
      />
      <span className="sr-only">{title || projectName}</span>
    </Link>
  );
}