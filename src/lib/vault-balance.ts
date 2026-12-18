import { Connection, PublicKey } from "@solana/web3.js";
import { getAccount } from "@solana/spl-token";

import { getServerEnv } from "@/lib/env";

/** Read USDC balance from a study vault ATA when funded on-chain; null if unavailable. */
export async function fetchVaultUsdcBalance(
  vaultAta: string | null | undefined,
): Promise<string | null> {
  if (!vaultAta) {
    return null;
  }
  try {
    const { SOLANA_RPC_URL } = getServerEnv();
    const connection = new Connection(SOLANA_RPC_URL, "confirmed");
    const account = await getAccount(connection, new PublicKey(vaultAta));
    const usdc = Number(account.amount) / 1_000_000;
    return usdc.toFixed(2);
  } catch {
    return null;
  }
}