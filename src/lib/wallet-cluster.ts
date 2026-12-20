import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";

export const APP_WALLET_NETWORK: WalletAdapterNetwork =
  (process.env.NEXT_PUBLIC_SOLANA_CLUSTER === "mainnet-beta"
    ? WalletAdapterNetwork.Mainnet
    : process.env.NEXT_PUBLIC_SOLANA_CLUSTER === "testnet"
      ? WalletAdapterNetwork.Testnet
      : WalletAdapterNetwork.Devnet) as WalletAdapterNetwork;

export function clusterLabel(
  cluster = process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "mainnet-beta",
): string {
  switch (cluster) {
    case "mainnet-beta":
      return "mainnet";
    case "testnet":
      return "testnet";
    default:
      return "devnet";
  }
}

export function clusterHumanLabel(
  cluster = process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "mainnet-beta",
): string {
  switch (cluster) {
    case "mainnet-beta":
      return "Solana mainnet";
    case "testnet":
      return "Solana testnet";
    default:
      return "Solana devnet (test USDC)";
  }
}