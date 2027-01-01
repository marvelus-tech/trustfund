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

export function LockClosedIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path
        fillRule="evenodd"
        d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function CurrencyDollarIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M10.464 8.746c.227-.18.497-.311.786-.394v2.795a2.252 2.252 0 01-.786-.393c-.394-.313-.546-.681-.546-1.004 0-.323.152-.691.546-1.004zM12.75 15.662v-2.824c.347.085.664.228.921.421.427.32.579.686.579.991 0 .305-.152.671-.579.991a2.534 2.534 0 01-.921.42z" />
      <path
        fillRule="evenodd"
        d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06 45.978 45.978 0 00-1.5 2.085c-.688.97-1.155 1.9-1.155 2.85 0 .95.467 1.88 1.155 2.85.412.58.88 1.12 1.5 2.085a.75.75 0 101.06-1.06 44.376 44.376 0 01-1.396-1.942c-.573-.8-.854-1.53-.854-2.13 0-.6.281-1.33.854-2.13A44.306 44.306 0 0110.28 9.28zm4.44 0a.75.75 0 011.06 1.06 45.978 45.978 0 011.5 2.085c.688.97 1.155 1.9 1.155 2.85 0 .95-.467 1.88-1.155 2.85a45.978 45.978 0 01-1.5 2.085.75.75 0 11-1.06-1.06 44.376 44.376 0 001.396-1.942c.573-.8.854-1.53.854-2.13 0-.6-.281-1.33-.854-2.13A44.306 44.306 0 0113.72 9.28z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function WalletIconSolid(props: IconProps) {
  return (
    <svg {...solidIconProps(props)}>
      <path d="M2.273 5.625A4.483 4.483 0 016.257 3h8.486a4.5 4.5 0 011.386.22l-1.17 1.17a3.375 3.375 0 00-4.626 0l-2.25 2.25a1.125 1.125 0 01-1.414 0l-1.17-1.17A4.483 4.483 0 002.273 5.625z" />
      <path
        fillRule="evenodd"
        d="M6.257 4.5a3 3 0 00-2.113.876l2.25 2.25a2.25 2.25 0 003.182 0l2.25-2.25A3 3 0 006.257 4.5zm10.236 1.84a.75.75 0 00-1.5 0v.75h-7.5v-.75a.75.75 0 00-1.5 0v2.25c0 .621.504 1.125 1.125 1.125h7.5c.621 0 1.125-.504 1.125-1.125v-2.25zm-10.5 4.5h7.5v4.875c0 .621-.504 1.125-1.125 1.125H5.628a3.375 3.375 0 01-3.375-3.375v-1.125c0-.621.504-1.125 1.125-1.125h7.5z"
        clipRule="evenodd"
      />
    </svg>
  );
}