import {
  studyCoverFallbackPalette,
  studyCoverFallbackVariant,
} from "@/lib/study-cover-fallback";

type Props = {
  studyId: string;
};

/** Deterministic abstract cover art (no project name; no wordmark). */
export function StudyCoverFallback({ studyId }: Props) {
  const variant = studyCoverFallbackVariant(studyId);
  const { bg, accent, soft } = studyCoverFallbackPalette(studyId);

  const gradId = `sf-${studyId.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12)}`;

  return (
    <svg
      viewBox="0 0 640 360"
      className="h-full w-full"
      role="img"
      aria-hidden
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg} />
          <stop offset="45%" stopColor={soft} stopOpacity="0.9" />
          <stop offset="100%" stopColor={accent} stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill={bg} />
      {variant === 0 && (
        <g transform="translate(320 180) rotate(14)">
          <rect x="-480" y="-80" width="220" height="520" fill={soft} opacity="0.7" />
          <rect x="-200" y="-140" width="140" height="560" fill={accent} opacity="0.18" />
          <rect x="60" y="-40" width="100" height="480" fill={soft} opacity="0.45" />
        </g>
      )}
      {variant === 1 && (
        <>
          <rect x="0" y="248" width="640" height="56" fill={accent} opacity="0.12" />
          <rect x="0" y="180" width="640" height="44" fill={soft} opacity="0.55" />
          <rect x="0" y="108" width="640" height="36" fill={accent} opacity="0.2" />
          <rect x="48" y="32" width="120" height="8" fill={accent} opacity="0.35" />
        </>
      )}
      {variant === 2 && (
        <>
          <circle cx="520" cy="72" r="88" fill={soft} opacity="0.65" />
          <rect x="-20" y="200" width="280" height="200" fill={accent} opacity="0.14" transform="rotate(-8 120 300)" />
          <rect x="380" y="220" width="200" height="160" fill={soft} opacity="0.4" />
        </>
      )}
      {variant === 3 && (
        <>
          <polygon points="0,0 280,0 0,220" fill={accent} opacity="0.22" />
          <rect x="400" y="0" width="240" height="360" fill={soft} opacity="0.35" />
          <rect x="72" y="260" width="180" height="12" fill={accent} opacity="0.3" />
        </>
      )}
      {variant === 4 && (
        <>
          <rect x="56" y="0" width="48" height="360" fill={soft} opacity="0.5" />
          <rect x="168" y="0" width="32" height="360" fill={accent} opacity="0.15" />
          <rect x="256" y="0" width="64" height="360" fill={soft} opacity="0.35" />
          <rect x="380" y="0" width="40" height="360" fill={accent} opacity="0.2" />
          <rect x="480" y="0" width="72" height="360" fill={soft} opacity="0.45" />
        </>
      )}
      {variant === 5 && (
        <>
          <rect x="0" y="0" width="640" height="360" fill={`url(#${gradId})`} />
          <rect x="88" y="48" width="200" height="120" fill={accent} opacity="0.08" transform="rotate(-6 188 108)" />
          <rect x="360" y="140" width="160" height="100" fill={soft} opacity="0.55" transform="rotate(8 440 190)" />
          <rect x="40" y="240" width="320" height="64" fill={accent} opacity="0.1" />
        </>
      )}
    </svg>
  );
}