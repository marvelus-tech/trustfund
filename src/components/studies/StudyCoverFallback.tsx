import {
  studyCoverFallbackPalette,
  studyCoverFallbackVariant,
} from "@/lib/study-cover-fallback";

type Props = {
  studyId: string;
};

/** Deterministic flat geometric cover (layout and palette derived independently from seed). */
export function StudyCoverFallback({ studyId }: Props) {
  const variant = studyCoverFallbackVariant(studyId);
  const { bg, accent, soft } = studyCoverFallbackPalette(studyId);

  return (
    <svg
      viewBox="0 0 640 360"
      className="h-full w-full"
      role="img"
      aria-hidden
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="640" height="360" fill={bg} />
      {variant === 0 && (
        <>
          <rect x="0" y="0" width="220" height="360" fill={soft} opacity="0.55" />
          <rect x="268" y="48" width="12" height="264" fill={accent} opacity="0.35" />
          <circle cx="498" cy="112" r="64" fill={accent} opacity="0.12" />
          <rect x="420" y="220" width="160" height="8" fill={accent} opacity="0.28" />
        </>
      )}
      {variant === 1 && (
        <>
          <rect x="56" y="72" width="528" height="40" fill={soft} opacity="0.5" />
          <rect x="56" y="160" width="380" height="28" fill={accent} opacity="0.16" />
          <rect x="56" y="232" width="220" height="20" fill={soft} opacity="0.65" />
          <rect x="488" y="0" width="96" height="360" fill={accent} opacity="0.08" />
        </>
      )}
      {variant === 2 && (
        <>
          <polygon points="0,360 0,120 200,360" fill={accent} opacity="0.14" />
          <rect x="320" y="56" width="128" height="128" fill={soft} opacity="0.45" transform="rotate(12 384 120)" />
          <rect x="88" y="40" width="64" height="64" fill={accent} opacity="0.2" />
        </>
      )}
      {variant === 3 && (
        <>
          <rect x="0" y="280" width="640" height="80" fill={soft} opacity="0.55" />
          <rect x="48" y="32" width="96" height="96" fill={accent} opacity="0.18" />
          <rect x="176" y="32" width="96" height="96" fill={soft} opacity="0.35" />
          <rect x="304" y="32" width="96" height="96" fill={accent} opacity="0.1" />
        </>
      )}
      {variant === 4 && (
        <>
          <line x1="96" y1="0" x2="96" y2="360" stroke={accent} strokeWidth="3" opacity="0.2" />
          <line x1="224" y1="0" x2="224" y2="360" stroke={soft} strokeWidth="8" opacity="0.5" />
          <line x1="416" y1="0" x2="416" y2="360" stroke={accent} strokeWidth="2" opacity="0.15" />
          <rect x="480" y="200" width="120" height="120" fill={accent} opacity="0.1" />
        </>
      )}
      {variant === 5 && (
        <>
          <rect x="0" y="0" width="360" height="200" fill={soft} opacity="0.4" />
          <rect x="400" y="40" width="200" height="12" fill={accent} opacity="0.3" />
          <rect x="400" y="80" width="140" height="12" fill={accent} opacity="0.18" />
          <rect x="40" y="248" width="560" height="72" fill={accent} opacity="0.08" />
        </>
      )}
    </svg>
  );
}