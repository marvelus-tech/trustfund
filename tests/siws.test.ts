import assert from "node:assert/strict";
import { describe, it } from "node:test";
import bs58 from "bs58";
import nacl from "tweetnacl";
import { Keypair } from "@solana/web3.js";

import {
  SIWS_SIGN_IN_STATEMENT,
  buildSiwsMessage,
  verifySiwsSignature,
} from "../src/lib/siws.ts";

describe("buildSiwsMessage", () => {
  it("includes the reassuring sign-in statement", () => {
    process.env.NEXT_PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://ntrust.ing";
    process.env.NEXT_PUBLIC_SOLANA_CLUSTER =
      process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "devnet";
    process.env.NEXT_PUBLIC_USDC_MINT =
      process.env.NEXT_PUBLIC_USDC_MINT ??
      "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
    process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID =
      process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID ??
      "HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ";

    const wallet = Keypair.generate().publicKey.toBase58();
    const message = buildSiwsMessage(wallet, "abc123nonce", "2026-01-01T00:00:00.000Z");

    assert.ok(message.includes(SIWS_SIGN_IN_STATEMENT));
    assert.ok(message.includes(`Nonce: abc123nonce`));
    assert.ok(message.includes(wallet));
    assert.ok(message.startsWith("ntrust.ing wants you to sign in"));
  });
});

describe("verifySiwsSignature", () => {
  it("verifies a message signed for sign-in end to end", () => {
    process.env.NEXT_PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://ntrust.ing";
    process.env.NEXT_PUBLIC_SOLANA_CLUSTER =
      process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "devnet";
    process.env.NEXT_PUBLIC_USDC_MINT =
      process.env.NEXT_PUBLIC_USDC_MINT ??
      "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
    process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID =
      process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID ??
      "HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ";

    const keypair = Keypair.generate();
    const wallet = keypair.publicKey.toBase58();
    const nonce = "deadbeef";
    const issuedAt = new Date().toISOString();
    const message = buildSiwsMessage(wallet, nonce, issuedAt);
    const sig = nacl.sign.detached(new TextEncoder().encode(message), keypair.secretKey);
    const signatureBase58 = bs58.encode(sig);

    assert.equal(verifySiwsSignature(wallet, message, signatureBase58), true);
    assert.equal(
      verifySiwsSignature(wallet, message.replace("no fees", "hidden fees"), signatureBase58),
      false,
    );
  });
});