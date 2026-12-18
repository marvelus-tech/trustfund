export const STUDY_CATEGORIES = [
  { id: "UX", label: "UX" },
  { id: "WALLET", label: "Wallet" },
  { id: "DEFI", label: "DeFi" },
  { id: "NFT", label: "NFT" },
  { id: "TRADING", label: "Trading" },
  { id: "OTHER", label: "Other" },
] as const;

export type StudyCategoryId = (typeof STUDY_CATEGORIES)[number]["id"];

export function isStudyCategoryId(value: string): value is StudyCategoryId {
  return STUDY_CATEGORIES.some((c) => c.id === value);
}

export function studyCategoryLabel(id: string): string {
  return STUDY_CATEGORIES.find((c) => c.id === id)?.label ?? id;
}