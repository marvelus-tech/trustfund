import type { StudyCoverKind } from "@/lib/study-card-types";

export function resolveStudyCover(input: {
  studyId: string;
  coverImageKey: string | null | undefined;
  brandProfileImageKey: string | null | undefined;
}): { kind: StudyCoverKind; studyId: string; imageUrl?: string } {
  if (input.coverImageKey) {
    return {
      kind: "cover",
      studyId: input.studyId,
      imageUrl: `/api/study-images/${encodeURIComponent(input.coverImageKey)}`,
    };
  }
  if (input.brandProfileImageKey) {
    return {
      kind: "profile",
      studyId: input.studyId,
      imageUrl: `/api/study-images/${encodeURIComponent(input.brandProfileImageKey)}`,
    };
  }
  return {
    kind: "fallback",
    studyId: input.studyId,
  };
}