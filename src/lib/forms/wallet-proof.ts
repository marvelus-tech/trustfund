import { getPublicEnv } from "@/lib/env";
import { assertWalletAddress } from "@/lib/solana";
import { createNonceValue, nonceExpiresAt, verifySiwsSignature } from "@/lib/siws";

export function buildWalletProofMessage(
  wallet: string,
  nonce: string,
  formId: string,
  submissionId: string,
  issuedAt: string,
): string {
  const { NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_SOLANA_CLUSTER } = getPublicEnv();
  const domain = new URL(NEXT_PUBLIC_APP_URL).host;

  return [
    `${domain} wants you to verify wallet control for a study form:`,
    wallet,
    "",
    "Statement: Prove wallet control for nTrust Forms. Never share your seed phrase.",
    `Form: ${formId}`,
    `Submission: ${submissionId}`,
    `URI: ${NEXT_PUBLIC_APP_URL}`,
    "Version: 1",
    `Chain ID: solana:${NEXT_PUBLIC_SOLANA_CLUSTER}`,
    `Nonce: ${nonce}`,
    `Issued At: ${issuedAt}`,
  ].join("\n");
}

export function newWalletProofNonce(): { nonce: string; expiresAt: Date; issuedAt: string } {
  return {
    nonce: createNonceValue(),
    expiresAt: nonceExpiresAt(),
    issuedAt: new Date().toISOString(),
  };
}

export type WalletProofRecord = {
  passed: boolean;
  pubkey: string;
  verifiedAt: string;
  eligibilityPassed?: boolean;
};

export function verifyWalletProofSubmission(input: {
  wallet: string;
  message: string;
  signature: string;
  expectedFormId: string;
  expectedSubmissionId: string;
  expectedNonce: string;
}): WalletProofRecord | null {
  try {
    const wallet = assertWalletAddress(input.wallet);
    if (!input.message.includes(`Form: ${input.expectedFormId}`)) return null;
    if (!input.message.includes(`Submission: ${input.expectedSubmissionId}`)) return null;
    if (!input.message.includes(`Nonce: ${input.expectedNonce}`)) return null;
    if (!verifySiwsSignature(wallet, input.message, input.signature)) return null;
    return {
      passed: true,
      pubkey: wallet,
      verifiedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}