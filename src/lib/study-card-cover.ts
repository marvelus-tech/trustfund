import { studyCoverFallbackDataUrl } from "@/lib/study-cover-fallback";
import { resolveStudyProjectName } from "@/lib/study-project-name";
import type { StudyCoverKind } from "@/lib/study-card-types";

export function resolveStudyCover(input: {
  studyId: string;
  coverImageKey: string | null | undefined;
  brandProfileImageKey: string | null | undefined;
  displayName: string | null | undefined;
  prototypeUrl: string;
}): { kind: StudyCoverKind; imageUrl: string } {
  const projectName = resolveStudyProjectName({
    displayName: input.displayName,
    prototypeUrl: input.prototypeUrl,
  });
  if (input.coverImageKey) {
    return {
      kind: "cover",
      imageUrl: `/api/study-images/${encodeURIComponent(input.coverImageKey)}`,
    };
  }
  if (input.brandProfileImageKey) {
    return {
      kind: "profile",
      imageUrl: `/api/study-images/${encodeURIComponent(input.brandProfileImageKey)}`,
    };
  }
  return {
    kind: "fallback",
    imageUrl: studyCoverFallbackDataUrl(input.studyId, projectName),
  };
}