import type { SVGProps } from "react";

/** Heroicons v2 outline paths (MIT), inlined to avoid a new dependency. */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function iconProps({ size = 20, className, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
    "aria-hidden": rest["aria-hidden"] ?? true,
    ...rest,
  };
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M8.25 4.5l7.5 7.5-7.5 7.5" />
    </svg>
  );
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M15.75 19.5L8.25 12l7.5-7.5" />
    </svg>
  );
}