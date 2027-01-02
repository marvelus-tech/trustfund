export const FALLBACK_VARIANT_COUNT = 6;

const PALETTES = [
  { bg: "#e8e4dc", accent: "#1f5f9e", soft: "#c5d4e4" },
  { bg: "#e5ebe6", accent: "#0f7a4a", soft: "#b8d4bc" },
  { bg: "#ebe6df", accent: "#8a5a00", soft: "#dcc9b0" },
  { bg: "#e6e8f0", accent: "#2775ca", soft: "#cfc0e8" },
  { bg: "#e4ecef", accent: "#4a515b", soft: "#b0d0dc" },
  { bg: "#f0e8e6", accent: "#8c3d32", soft: "#e0bdb8" },
] as const;

export function hashStudySeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function studyCoverFallbackVariant(studyId: string): number {
  const h = hashStudySeed(studyId);
  return (h >>> 16) % FALLBACK_VARIANT_COUNT;
}

export function studyCoverFallbackPalette(studyId: string) {
  const h = hashStudySeed(studyId);
  return PALETTES[(h >>> 8) % PALETTES.length];
}

/** @deprecated Use inline StudyCoverFallback for font loading. */
export function studyCoverFallbackDataUrl(studyId: string): string {
  const v = studyCoverFallbackVariant(studyId);
  const { bg, accent, soft } = studyCoverFallbackPalette(studyId);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect fill="${bg}" width="640" height="360"/></svg>`;
  void v;
  void accent;
  void soft;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}