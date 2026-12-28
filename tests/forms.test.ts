import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { assertNoBannedTerms } from "../src/lib/study-planner/banned-terms.ts";
import { nextBlockKey, resolveJumpAfterBlock, visibleBlockKeys } from "../src/lib/forms/logic.ts";
import { emptyDraftSchema, formDraftSchema, logicRuleSchema } from "../src/lib/forms/schema.ts";
import { snapshotFromDraft, validateDraftForPublish } from "../src/lib/forms/versions.ts";
import { validateAnswersForSubmit } from "../src/lib/forms/validate.ts";
import { generateFormDraftFromPrompt } from "../src/lib/forms/ai/generate-fallback.ts";
import { auditFormDraft, reachableBlockKeys } from "../src/lib/forms/ai/audit-form.ts";
import { agentSubmissionAllowed, formRequiresHumanSession } from "../src/lib/forms/human-gate.ts";
import { computeFormFunnel, submissionProgressedPastBlock } from "../src/lib/forms/analytics/funnel.ts";
import { isAnalyticsPreviewActive } from "../src/lib/forms/preview.ts";
import {
  extractQualitativeThemeText,
  themeClusterBlockKeys,
} from "../src/lib/forms/insights/theme-inputs.ts";
import { buildJsonExport } from "../src/lib/forms/export.ts";
import { buildAgentDescriptor } from "../src/lib/forms/agent-descriptor.ts";
import { assertSafeWebhookUrl, signWebhookBody } from "../src/lib/forms/webhooks.ts";
import { buildWalletProofMessage } from "../src/lib/forms/wallet-proof.ts";
import {
  DEFAULT_FORM_TITLE,
  isDefaultFormTitle,
  isPlaceholderFormSlug,
} from "../src/lib/forms/slug-shared.ts";
import { slugifyTitle } from "../src/lib/forms/slug.ts";
import { resolveThankYouChoiceHref } from "../src/lib/forms/thank-you-choices.ts";
import { buildCryptoUsers2027Draft } from "../src/lib/forms/templates/crypto-users-2027.ts";
import { createNonceValue } from "../src/lib/siws.ts";

describe("nTrust Forms", () => {
  it("detects placeholder form slugs and default titles", () => {
    assert.equal(isDefaultFormTitle(DEFAULT_FORM_TITLE), true);
    assert.equal(isDefaultFormTitle("My study"), false);
    const slug = slugifyTitle(DEFAULT_FORM_TITLE);
    assert.ok(isPlaceholderFormSlug(slug));
    assert.equal(isPlaceholderFormSlug(slugifyTitle("Wallet onboarding")), false);
  });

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

  it("computes welcome and thank-you funnel without false 100% drop-off", () => {
    const schema = formDraftSchema.parse({
      schemaVersion: 1,
      layout: "FOCUSED_FLOW",
      blocks: [
        { key: "w", type: "welcome", title: "Hi" },
        { key: "q1", type: "short_text", title: "Wallet", required: true },
        { key: "t", type: "thank_you", title: "Thanks" },
      ],
      logic: [],
    });
    const welcome = schema.blocks[0]!.key;
    const q1 = schema.blocks[1]!.key;
    const thanks = schema.blocks[2]!.key;
    const submission = {
      id: "s1",
      status: "COMPLETE",
      durationMs: 12_000,
      lastBlockKey: thanks,
      answers: [{ blockKey: q1, answeredAt: new Date("2026-01-01T00:01:00Z") }],
    };
    assert.equal(submissionProgressedPastBlock(schema, submission, welcome), true);
    const funnel = computeFormFunnel(
      schema,
      [
        { type: "view", blockKey: null },
        { type: "started", blockKey: null },
        { type: "block_view", blockKey: welcome },
        { type: "block_view", blockKey: thanks },
      ],
      [submission],
    );
    assert.equal(funnel.completions, 1);
    const welcomeRow = funnel.blocks.find((b) => b.blockKey === welcome);
    const thanksRow = funnel.blocks.find((b) => b.blockKey === thanks);
    assert.ok(welcomeRow && thanksRow);
    assert.equal(welcomeRow.completions, 1);
    assert.equal(welcomeRow.dropOffRate, 0);
    assert.equal(thanksRow.completions, 1);
    assert.equal(thanksRow.dropOffRate, 0);
  });

  it("detects analytics preview mode and skips persistence flags", () => {
    assert.equal(isAnalyticsPreviewActive({ previewQuery: "1" }), true);
    assert.equal(isAnalyticsPreviewActive({ body: { preview: true } }), true);
    assert.equal(isAnalyticsPreviewActive({ previewQuery: "0", body: {} }), false);
  });

  it("excludes short_text from theme clustering inputs", () => {
    const schema = formDraftSchema.parse({
      schemaVersion: 1,
      layout: "FOCUSED_FLOW",
      blocks: [
        { key: "w", type: "welcome", title: "Hi" },
        { key: "wallet", type: "short_text", title: "Wallet name" },
        { key: "feedback", type: "long_text", title: "What confused you?" },
        {
          key: "proto",
          type: "prototype_task",
          title: "Try flow",
          target: { kind: "url", href: "https://example.com" },
          followUps: ["confusion"],
        },
        { key: "t", type: "thank_you", title: "Thanks" },
      ],
      logic: [],
    });
    const keys = themeClusterBlockKeys(schema);
    assert.equal(keys.has("wallet"), false);
    assert.equal(keys.has("feedback"), true);
    assert.equal(keys.has("proto"), true);
    assert.equal(
      extractQualitativeThemeText(
        schema.blocks.find((b) => b.key === "wallet")!,
        "phantom solflare",
        "phantom solflare",
      ),
      null,
    );
    assert.equal(
      extractQualitativeThemeText(
        schema.blocks.find((b) => b.key === "feedback")!,
        "I could not find the confirm button",
        "I could not find the confirm button",
      ),
      "I could not find the confirm button",
    );
    assert.equal(
      extractQualitativeThemeText(
        schema.blocks.find((b) => b.key === "proto")!,
        { confusion: "The modal never opened on mobile" },
        null,
      ),
      "The modal never opened on mobile",
    );
  });

  it("exports JSON with wallet proof and source fields", () => {
    const schema = emptyDraftSchema();
    const payload = buildJsonExport(schema, [
      {
        id: "sub1",
        formId: "f",
        versionId: "v",
        studySubmissionId: null,
        respondentUserId: null,
        status: "COMPLETE",
        source: "agent",
        resumeTokenHash: "hash",
        lastBlockKey: null,
        walletProof: { pass: true },
        startedAt: new Date("2026-01-01T00:00:00Z"),
        completedAt: new Date("2026-01-01T00:05:00Z"),
        durationMs: 300_000,
        ipHash: null,
        userAgent: null,
        answers: [],
        media: [],
      },
    ]);
    assert.equal(payload.submissions[0]?.source, "agent");
    assert.deepEqual(payload.submissions[0]?.walletProof, { pass: true });
  });

  it("builds agent.json descriptor when opted in", () => {
    const schema = emptyDraftSchema();
    schema.blocks.splice(1, 0, { key: "q1", type: "short_text", title: "Feedback", required: true });
    const descriptor = buildAgentDescriptor(
      {
        title: "Demo",
        slug: "demo-form",
        agentSubmitEnabled: true,
        kind: "STANDALONE",
        settings: {},
      },
      schema,
    );
    assert.ok(descriptor);
    assert.equal(descriptor?.slug, "demo-form");
    assert.ok(descriptor?.submit.url.includes("/api/forms/agent/demo-form/submit"));
  });

  it("blocks agent submission for study forms", () => {
    assert.equal(
      agentSubmissionAllowed({ kind: "STUDY", humanOnly: true, agentSubmitEnabled: true }),
      false,
    );
    assert.equal(
      agentSubmissionAllowed({ kind: "STANDALONE", humanOnly: true, agentSubmitEnabled: true }),
      false,
    );
    assert.equal(
      agentSubmissionAllowed({ kind: "STANDALONE", humanOnly: false, agentSubmitEnabled: true }),
      true,
    );
  });

  it("signs webhooks with HMAC and blocks SSRF targets", () => {
    const sig = signWebhookBody("secret", '{"ok":true}', 1_700_000_000);
    assert.match(sig, /^[a-f0-9]{64}$/);
    assert.equal(assertSafeWebhookUrl("http://127.0.0.1/hook").ok, false);
    assert.equal(assertSafeWebhookUrl("https://hooks.example.com/ntrust").ok, true);
  });

  it("resolves thank-you CTAs for waitlist vs live launch", () => {
    const thanks = buildCryptoUsers2027Draft().blocks.find((b) => b.type === "thank_you");
    assert.ok(thanks && thanks.type === "thank_you");
    const primary = thanks.primaryChoice;
    assert.ok(primary);
    assert.equal(
      resolveThankYouChoiceHref(primary, { launched: false }),
      "/?segment=brand&src=crypto-survey-2027#waitlist",
    );
    assert.equal(resolveThankYouChoiceHref(primary, { launched: true }), "/forms/new");
    const draft = buildCryptoUsers2027Draft();
    assert.equal(formDraftSchema.safeParse(draft).success, true);
    assert.doesNotThrow(() => validateDraftForPublish(draft));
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