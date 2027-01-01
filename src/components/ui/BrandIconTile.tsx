import type { LucideIcon } from "lucide-react";
const TILE_SIZES = {
  sm: { box: "h-10 w-10", icon: 20 },
  md: { box: "h-12 w-12", icon: 22 },
} as const;

type Size = keyof typeof TILE_SIZES;

type Props = {
  icon: LucideIcon;
  size?: Size;
  /** Defaults to 1.75 per brand guidelines */
  strokeWidth?: number;
  className?: string;
  children?: never;
};

export function BrandIconTile({ icon: Icon, size = "md", strokeWidth = 1.75, className = "" }: Props) {
  const dims = TILE_SIZES[size];
  return (
    <span
      className={`brand-icon-tile inline-flex shrink-0 items-center justify-center ${dims.box} ${className}`.trim()}
    >
      <Icon size={dims.icon} strokeWidth={strokeWidth} className="text-white" aria-hidden />
    </span>
  );
}
