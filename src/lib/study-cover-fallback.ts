/** Deterministic branded fallback when no cover or profile image is set. */

const PALETTES = [
  { bg: "#e5ebf0", ink: "#111418", band: "#c5d4e4" },
  { bg: "#e8efe6", ink: "#111418", band: "#b8d4bc" },
  { bg: "#f0ebe3", ink: "#111418", band: "#dcc9b0" },
  { bg: "#ebe6f2", ink: "#111418", band: "#cfc0e8" },
  { bg: "#e6eef0", ink: "#111418", band: "#b0d0dc" },
  { bg: "#f2e8e6", ink: "#111418", band: "#e0bdb8" },
] as const;

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function studyCoverFallbackPalette(studyId: string) {
  return PALETTES[hashSeed(studyId) % PALETTES.length];
}

/** SVG data URL for mockup-style angled bands and project label. */
export function studyCoverFallbackDataUrl(studyId: string, projectName: string): string {
  const { bg, ink, band } = studyCoverFallbackPalette(studyId);
  const safeName = projectName
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;")
    .slice(0, 48);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" role="img" aria-hidden="true">
  <rect width="640" height="360" fill="${bg}"/>
  <g transform="translate(320 180) rotate(14)">
    <rect x="-520" y="-120" width="280" height="900" fill="${band}" opacity="0.55"/>
    <rect x="-180" y="-200" width="200" height="900" fill="${band}" opacity="0.35"/>
    <rect x="40" y="-80" width="160" height="900" fill="${band}" opacity="0.45"/>
  </g>
  <text x="32" y="72" fill="${ink}" font-family="Instrument Sans, sans-serif" font-size="34" font-weight="500" letter-spacing="-0.04em">${safeName}</text>
  <text x="32" y="322" fill="${ink}" font-family="Instrument Sans, sans-serif" font-size="22" font-style="italic" opacity="0.85">nTrust</text>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}