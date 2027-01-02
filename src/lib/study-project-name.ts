/** Display name for a study's project row (never a full wallet address). */
export function resolveStudyProjectName(input: {
  displayName: string | null | undefined;
  prototypeUrl: string;
}): string {
  const trimmed = input.displayName?.trim();
  if (trimmed) return trimmed;
  try {
    return new URL(input.prototypeUrl).hostname.replace(/^www\./, "");
  } catch {
    return "Project";
  }
}