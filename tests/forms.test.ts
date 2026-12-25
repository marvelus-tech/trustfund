import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { assertNoBannedTerms } from "../src/lib/study-planner/banned-terms.ts";
import { nextBlockKey, resolveJumpAfterBlock, visibleBlockKeys } from "../src/lib/forms/logic.ts";
import { emptyDraftSchema, formDraftSchema, logicRuleSchema } from "../src/lib/forms/schema.ts";
import { snapshotFromDraft, validateDraftForPublish } from "../src/lib/forms/versions.ts";
import { validateAnswersForSubmit } from "../src/lib/forms/validate.ts";
import { generateFormDraftFromPrompt } from "../src/lib/forms/ai/generate-fallback.ts";
import { auditFormDraft, reachableBlockKeys } from "../src/lib/forms/ai/audit-form.ts";
import { formRequiresHumanSession } from "../src/lib/forms/human-gate.ts";
import {
  buildWalletProofMessage,
  verifyWalletProofSubmission,
} from "../src/lib/forms/wallet-proof.ts";
import { createNonceValue } from "../src/lib/siws.ts";

describe("nTrust Forms", () => {
  it("parses empty draft schema", () => {
    const draft = emptyDraftSchema();
    assert.equal(formDraftSchema.safeParse(draft).success, true);
    assertNoBannedTerms(draft.blocks[0]!.body ?? "");
  });

  it("evaluates branching jump rules", () => {
    const schema = formDraftSchema.parse({
      schemaVersion: 1,
      layout: "FOCUSED_FLOW",
      blocks: [
        { key: "w", type: "welcome", title: "Hi" },
        { key: "q1", type: "yes_no", title: "Done?", required: true },
        { key: "q2", type: "short_text", title: "Why not?" },
        { key: "q3", type: "short_text", title: "Anything else?" },
        { key: "t", type: "thank_you", title: "Thanks" },
      ],
      logic: [
        {
          when: { block: "q1", op: "equals", value: "no" },
          then: { jump: "q2" },
        },
        {
          when: { block: "q1", op: "equals", value: "yes" },
          then: { jump: "t" },
        },
      ],
    });

    const withNo = { q1: "no" };
    const jump = resolveJumpAfterBlock("q1", schema, withNo);
    assert.ok(jump && "jump" in jump && jump.jump === "q2");
    const order = visibleBlockKeys(schema, withNo);
    assert.ok(order.includes("q2"));

    const withYes = { q1: "yes" };
    const next = nextBlockKey("q1", schema, withYes);
    assert.equal(next, "t");
  });

  it("validates logic rule schema", () => {
    const parsed = logicRuleSchema.safeParse({
      when: { block: "a", op: "equals", value: "x" },
      then: { jump: "b" },
    });
    assert.equal(parsed.success, true);
  });

  it("publish creates immutable snapshots", () => {
    const draft = emptyDraftSchema();
    const ready = validateDraftForPublish(draft);
    const snap = snapshotFromDraft(ready);
    ready.blocks[0] = { ...ready.blocks[0]!, title: "Changed after publish" };
    assert.notEqual(snap.blocks[0]!.title, ready.blocks[0]!.title);
  });

  it("rejects invalid submissions for required fields", () => {
    const schema = formDraftSchema.parse({
      schemaVersion: 1,
      layout: "FOCUSED_FLOW",
      blocks: [
        { key: "w", type: "welcome", title: "Hi" },
        { key: "email", type: "email", title: "Work email", required: true },
        { key: "t", type: "thank_you", title: "Thanks" },
      ],
      logic: [],
    });
    const issues = validateAnswersForSubmit(schema, {});
    assert.ok(issues.some((i) => i.blockKey === "email"));
  });

  it("generate fallback passes schema validation", () => {
    const draft = generateFormDraftFromPrompt("Understand wallet connect drop-off");
    assert.equal(formDraftSchema.safeParse(draft).success, true);
    assert.ok(draft.blocks.some((b) => b.type === "welcome"));
    assert.ok(draft.blocks.some((b) => b.type === "thank_you"));
  });

  it("audit flags unreachable required blocks", () => {
    const schema = formDraftSchema.parse({
      schemaVersion: 1,
      layout: "FOCUSED_FLOW",
      blocks: [
        { key: "w", type: "welcome", title: "Hi" },
        { key: "q1", type: "yes_no", title: "Done?", required: true },
        { key: "q2", type: "short_text", title: "Unreachable", required: true },
        { key: "t", type: "thank_you", title: "Thanks" },
      ],
      logic: [
        { when: { block: "q1", op: "equals", value: "yes" }, then: { jump: "t" } },
        { when: { block: "q1", op: "equals", value: "no" }, then: { jump: "t" } },
      ],
    });
    const reachable = reachableBlockKeys(schema);
    assert.equal(reachable.has("q2"), false);
    const audit = auditFormDraft(schema);
    assert.ok(audit.issues.some((i) => i.blockKey === "q2"));
  });

  it("humanOnly gate applies to study forms", () => {
    assert.equal(formRequiresHumanSession({ humanOnly: false, kind: "STUDY" }), true);
    assert.equal(formRequiresHumanSession({ humanOnly: false, kind: "STANDALONE" }), false);
    assert.equal(formRequiresHumanSession({ humanOnly: true, kind: "STANDALONE" }), true);
  });

  it("wallet-proof nonce binds form and submission in message", () => {
    process.env.NEXT_PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://ntrust.ing";
    process.env.NEXT_PUBLIC_SOLANA_CLUSTER = process.env.NEXT_PUBLIC_SOLANA_CLUSTER ?? "devnet";
    process.env.NEXT_PUBLIC_USDC_MINT =
      process.env.NEXT_PUBLIC_USDC_MINT ?? "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
    process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID =
      process.env.NEXT_PUBLIC_TRUSTFUND_PROGRAM_ID ?? "HesUzke1bLkdcYvKKPBFcZd5ThYWLZ1E7ZU2rxNHZuxJ";
    const formId = "form_test";
    const submissionId = "sub_test";
    const nonce = createNonceValue();
    const issuedAt = new Date().toISOString();
    const wallet = "11111111111111111111111111111112";
    const message = buildWalletProofMessage(wallet, nonce, formId, submissionId, issuedAt);
    assert.ok(message.includes(`Form: ${formId}`));
    assert.ok(message.includes(`Submission: ${submissionId}`));
    assert.ok(message.includes(`Nonce: ${nonce}`));
  });

  it("keeps runner copy free of banned terms", () => {
    const copy = [
      "Welcome. About 5 minutes. Press Enter to continue.",
      "Thank you. We appreciate your time.",
      "Pick one option to continue.",
    ].join("\n");
    assertNoBannedTerms(copy);
  });
});