export function shortWallet(address: string): string {
  if (address.length < 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function testerLabel(displayName: string | null | undefined, walletAddress: string): string {
  if (displayName?.trim()) return displayName.trim();
  return `Tester ${shortWallet(walletAddress)}`;
}