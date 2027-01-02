"use client";

import type { LucideIcon } from "lucide-react";
import {
  Ban,
  CircleDollarSign,
  EyeOff,
  FolderOpen,
  KeyRound,
  Lock,
  Wallet,
} from "lucide-react";

type WalletSignEducationProps = {
  className?: string;
  /** Sign-in and connect CTAs show benefits + limits; form wallet-proof shows limits only. */
  context?: "sign-in" | "message";
};

const EYEBROW_CLASS =
  "mb-2 text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-tf-muted";

/** Account + signing education for wallet connect flows. */
export function WalletSignEducation({
  className = "",
  context = "sign-in",
}: WalletSignEducationProps) {
  return (
    <div className={`space-y-5 ${className}`.trim()}>
      {context === "sign-in" ? <WhatSigningInDoes /> : null}
      <WhatSigningNeverDoes />
    </div>
  );
}

function WhatSigningInDoes() {
  return (
    <section aria-labelledby="wallet-does-heading">
      <p id="wallet-does-heading" className={EYEBROW_CLASS}>
        What signing in does
      </p>
      <ul className="flex flex-col gap-2">
        <DoesRow
          Icon={KeyRound}
          text="Your wallet is your nTrust login. No email or password."
        />
        <DoesRow
          Icon={FolderOpen}
          text="Forms you own and their responses follow this wallet on any device."
        />
        <DoesRow
          Icon={Wallet}
          text="When you test studies, approved USDC rewards pay to this address."
        />
        <DoesRow Icon={EyeOff} text="We never see your private keys or seed phrase." />
      </ul>
    </section>
  );
}

function WhatSigningNeverDoes() {
  return (
    <section aria-labelledby="wallet-never-heading">
      <p id="wallet-never-heading" className={EYEBROW_CLASS}>
        What signing never does
      </p>
      <ul className="flex max-[360px]:flex-col max-[360px]:items-stretch max-[360px]:gap-1.5 min-[361px]:flex-row min-[361px]:flex-nowrap min-[361px]:items-center min-[361px]:justify-center gap-2 text-[0.6875rem] font-medium text-tf-ink-2 sm:gap-3 sm:text-xs">
        <NeverChip Icon={Ban} label="No transaction" />
        <NeverChip Icon={CircleDollarSign} label="No fees" />
        <NeverChip Icon={Lock} label="No access to funds" />
      </ul>
    </section>
  );
}

function DoesRow({ Icon, text }: { Icon: LucideIcon; text: string }) {
  return (
    <li className="flex items-start gap-3 text-left text-sm leading-snug text-tf-ink-2">
      <span
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] bg-tf-band text-tf-accent"
        aria-hidden
      >
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
      </span>
      <span className="text-pretty">{text}</span>
    </li>
  );
}

function NeverChip({ Icon, label }: { Icon: LucideIcon; label: string }) {
  return (
    <li className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[2px] bg-tf-band/70 px-2 py-1 max-[360px]:justify-center min-[361px]:shrink-0">
      <Icon className="h-3.5 w-3.5 shrink-0 text-tf-accent" strokeWidth={2} aria-hidden />
      <span className="whitespace-nowrap">{label}</span>
    </li>
  );
}

/** @deprecated Use WalletSignEducation */
export function WalletConnectReassurance({ className = "" }: { className?: string }) {
  return <WalletSignEducation className={className} context="sign-in" />;
}

/** @deprecated Use WalletSignEducation */
export function WalletSignExplainer({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <WhatSigningNeverDoes />
    </div>
  );
}