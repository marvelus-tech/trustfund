/** Width for horizontal bar fill (percent of track), always visible when count > 0 */
export function barFillWidthPercent(percent: number): number {
  if (percent <= 0) return 0;
  return Math.max(2, Math.min(100, percent));
}

/**
 * Tailwind classes for bar fill. Do not use opacity modifiers on `bg-tf-accent` (CSS var);
 * non-leading bars use `bg-tf-accent-bar-muted` instead.
 */
export function barFillClassName(isLeader: boolean, interactive: boolean): string {
  if (isLeader) {
    return "bg-tf-accent";
  }
  if (!interactive) {
    return "bg-transparent";
  }
  return "bg-tf-accent-bar-muted group-hover:bg-tf-accent-bar-hover";
}