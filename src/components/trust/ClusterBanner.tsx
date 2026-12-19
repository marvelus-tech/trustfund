import Link from "next/link";

import { clusterLabel, isMainnet } from "@/lib/site";

/** Site-wide strip when the deployment is not mainnet-beta. Hidden on mainnet. */
export function ClusterBanner() {
  if (isMainnet()) return null;

  return (
    <p
      role="status"
      className="border-b border-tf-warning/25 bg-[color-mix(in_srgb,var(--tf-warning)_9%,white)] px-4 py-2 text-center text-xs text-tf-text"
    >
      <span className="font-medium">{clusterLabel()} demo.</span> Vaults and payouts use
      test USDC, not mainnet dollars.{" "}
      <Link
        href="/how-it-works#network"
        className="rounded text-tf-link underline-offset-2 hover:underline focus-tf"
      >
        Network details
      </Link>
    </p>
  );
}
