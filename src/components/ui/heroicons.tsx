import type { SVGProps } from "react";

/** Heroicons v2 outline paths (MIT), inlined to avoid a new dependency. */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function solidIconProps({ size = 20, className, ...rest }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    className,
    "aria-hidden": rest["aria-hidden"] ?? true,
    ...rest,
  };
}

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

/** Three stacked chevrons for pill CTAs (reference-style). */
export function ChevronTripleLeftIcon(props: IconProps) {
  const { size = 18, ...rest } = props;
  return (
    <svg {...iconProps({ size, ...rest })}>
      <path d="M13.5 4.5L7.5 12l6 7.5M10.5 4.5L4.5 12l6 7.5" />
    </svg>
  );
}

export function ChevronTripleRightIcon(props: IconProps) {
  const { size = 18, ...rest } = props;
  return (
    <svg {...iconProps({ size, ...rest })}>
      <path d="M10.5 4.5l6 7.5-6 7.5M7.5 4.5l6 7.5-6 7.5" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <svg {...iconProps({ ...props, strokeWidth: 2.25 })}>
      <path d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );
}

export function ClipboardDocumentListIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c.712 0 1.39.18 1.976.501a48.42 48.42 0 011.202.287M10.5 2.25H8.25a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 0010.25 21h7.5A2.25 2.25 0 0020 18.75V9.372a2.25 2.25 0 00-.659-1.591l-3.75-3.75A2.25 2.25 0 0014.378 3.75H10.5z" />
    </svg>
  );
}

export function VideoCameraIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
    </svg>
  );
}

export function CheckBadgeIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...iconProps(props)}>
      <path d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
  );
}

/** Solid variants for brand tiles on photography (Heroicons v2 solid paths). */
export function ClipboardDocumentListIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M7.502 6h7.128A3.375 3.375 0 0118 9.375v9.375a3 3 0 003-3V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c.712 0 1.39.18 1.976.501a48.42 48.42 0 011.202.287m-5.801 3.18A2.252 2.252 0 0011 6.75h-1.5a2.252 2.252 0 00-2.002 1.029A2.252 2.252 0 007.502 6h1.5zM11 6.75a2.25 2.25 0 012.25-2.25h.008a2.25 2.25 0 012.25 2.25v.008a2.25 2.25 0 01-2.25 2.25h-.008a2.25 2.25 0 01-2.25-2.25V6.75zM8.25 9.75a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h6a.75.75 0 000-1.5h-6zm.75 2.25a.75.75 0 01.75-.75h6a.75.75 0 010 1.5h-6a.75.75 0 01-.75-.75zm.75 2.25a.75.75 0 000 1.5h6a.75.75 0 000-1.5h-6z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function VideoCameraIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M4.5 5.653c0-1.426 1.529-2.33 2.779-1.643l12.54 7.341c1.26.74 1.26 2.546 0 3.286L7.28 19.991c-1.25.687-2.779-.217-2.779-1.643V5.653z" />
    </svg>
  );
}

export function ArrowsRightLeftIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M19.5 12.572v-7.25a2.25 2.25 0 00-2.25-2.25H8.123l1.294 1.293a.75.75 0 11-1.06 1.06L5.25 4.28l2.607-2.608a.75.75 0 011.06 1.06L7.623 4.25h8.877c1.525 0 2.75 1.225 2.75 2.75v7.25a.75.75 0 001.5 0zm-13.5 2.428a2.25 2.25 0 012.25-2.25h9.127l-1.294-1.293a.75.75 0 111.06-1.06l3.107 3.107a.75.75 0 010 1.06l-3.107 3.107a.75.75 0 01-1.06-1.06L8.127 13.75H5.25a.75.75 0 000 1.5h8.877l-1.294 1.293a.75.75 0 001.06 1.06l3.107-3.107z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function BookOpenIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A8.237 8.237 0 016 18.75c1.995 0 3.823.707 5.25 1.886V4.533zM12.75 20.636A8.214 8.214 0 0118 18.75c.966 0 1.89.166 2.75.47a.75.75 0 001-.708V4.262a.75.75 0 00-.5-.707A9.735 9.735 0 0018 3a9.707 9.707 0 00-5.25 1.533v16.103z" />
    </svg>
  );
}

export function WalletIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M2.25 6.375c0-1.036.84-1.875 1.875-1.875h15.75c1.035 0 1.875.84 1.875 1.875v9.75c0 1.035-.84 1.875-1.875 1.875H4.125A1.875 1.875 0 012.25 16.125v-9.75zM4.125 7.5a.375.375 0 00-.375.375v.75c0 .207.168.375.375.375h.75a.375.375 0 00.375-.375v-.75A.375.375 0 004.875 7.5h-.75zm10.875 0a.75.75 0 000 1.5h3.375a.75.75 0 000-1.5H15z" />
    </svg>
  );
}

export function BoltIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l1.992-7.302H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function ChartBarIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V4.125c0-1.036-.84-1.875-1.875-1.875h-.75zM9.75 8.625c0-1.036-.84-1.875-1.875-1.875h-.75c-1.036 0-1.875.84-1.875 1.875v11.25c0 1.035.84 1.875 1.875 1.875h.75c1.035 0 1.875-.84 1.875-1.875V8.625zM3 13.125c0-1.036.84-1.875 1.875-1.875h.75c1.035 0 1.875.84 1.875 1.875v6.75c0 1.035-.84 1.875-1.875 1.875h-.75A1.875 1.875 0 013 19.875v-6.75z" />
    </svg>
  );
}

export function UsersIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
    </svg>
  );
}

export function ScaleIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M12 2.25c-2.429 0-4.817.178-7.152.521C2.87 3.061 1.5 4.62 1.5 6.375V17.25c0 1.756 1.37 3.314 3.348 3.604 2.335.343 4.723.521 7.152.521s4.817-.178 7.152-.521c1.978-.29 3.348-1.848 3.348-3.604V6.375c0-1.755-1.37-3.314-3.348-3.603A49.007 49.007 0 0012 2.25zM5.458 9.525a.75.75 0 01.958.22l2.54 3.839a.75.75 0 01-.79 1.173L5.25 11.25V18a.75.75 0 01-1.5 0v-6.75l1.458.225zm11.5 0a.75.75 0 00-.958.22l-2.54 3.839a.75.75 0 00.79 1.173L18.75 11.25V18a.75.75 0 001.5 0v-6.75l-1.458.225z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function HashtagIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M10.914 2.25a.75.75 0 00-.665-.514l-5.13-.932a.75.75 0 10-.22 1.48l4.635.84a.75.75 0 01.665.514l.422 2.276H6.61a.75.75 0 000 1.5h2.053l.61 3.287H5.25a.75.75 0 000 1.5h4.024l.422 2.277a.75.75 0 00.665.515l5.13.932a.75.75 0 00.22-1.48l-4.635-.84a.75.75 0 01-.665-.514l-.422-2.276h3.91a.75.75 0 000-1.5h-3.91l-.61-3.287h3.91a.75.75 0 000-1.5h-4.024l-.422-2.277z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function CheckBadgeIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M8.603 3.799A4.49 4.49 0 0112 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 013.498-1.307 4.491 4.491 0 017.022 5.516 4.49 4.49 0 01.496 4.984A4.49 4.49 0 0121 19.5a4.49 4.49 0 01-3.397 1.549 4.49 4.49 0 01-3.498-1.306 4.491 4.491 0 00-5.424 0 4.49 4.49 0 01-3.498 1.306 4.49 4.49 0 01-3.397-1.549 4.49 4.49 0 01-4.984-.496 4.49 4.49 0 01-1.307-3.498 4.49 4.49 0 010-4.984 4.49 4.49 0 011.307-3.497 4.49 4.49 0 015.516-7.022 4.49 4.49 0 014.984.496zm2.28 7.07a.75.75 0 00-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
        clipRule="evenodd"
      />
    </svg>
  );
}