import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  __testResetDeliverOverride,
  __testSetDeliverOverride,
  deliverEmail,
} from "../src/lib/email/deliver.ts";
import { renderWaitlistBrandEmail } from "../src/lib/email/templates/waitlist-brand.ts";
import { renderWaitlistTesterEmail } from "../src/lib/email/templates/waitlist-tester.ts";
import { runWaitlistConfirmationAfterSend } from "../src/lib/email/waitlist-confirmation-after.ts";
import {
  buildWaitlistConfirmationPayload,
  sendWaitlistConfirmationEmail,
} from "../src/lib/email/waitlist-confirmation.ts";

const UNSUB = "https://ntrust.ing/api/waitlist/unsubscribe?token=abc";

describe("waitlist confirmation email", () => {
  afterEach(() => {
    __testResetDeliverOverride();
    delete process.env.RESEND_API_KEY;
  });

  it("renders tester and brand subjects and visible link labels", () => {
    const tester = renderWaitlistTesterEmail({
      unsubscribeUrl: UNSUB,
      referralUrl: "https://ntrust.ing/?ref=sample12",
    });
    assert.equal(tester.subject, "You're on the nTrust tester list");
    assert.match(tester.html, />ntrust\.ing\/testers</);
    assert.match(tester.html, />ntrust\.ing\/\?ref=sample12</);
    assert.doesNotMatch(tester.text, /https:\/\//);

    const brand = renderWaitlistBrandEmail({ unsubscribeUrl: UNSUB });
    assert.equal(brand.subject, "You're on the nTrust brand list");
    assert.match(brand.html, /ntrust\.ing\/tools\/study-planner/);
    assert.match(brand.html, /ntrust\.ing\/guides/);
    assert.doesNotMatch(brand.text, /trench/i);
    assert.doesNotMatch(tester.text, /—/);
    assert.match(tester.text, /The nTrust team\./);
    assert.match(brand.html, />The nTrust team\.<\/p>/);
    assert.doesNotMatch(tester.text, /founder of nTrust/);
  });

  it("builds payload only for newly created leads with a token", () => {
    const input = {
      email: "tester@example.com",
      segment: "tester" as const,
    };

    const repeat = buildWaitlistConfirmationPayload(input, {
      id: "1",
      created: false,
      segment: "tester",
      unsubscribeToken: "tok",
    });
    assert.equal(repeat, null);

    const fresh = buildWaitlistConfirmationPayload(input, {
      id: "2",
      created: true,
      segment: "tester",
      unsubscribeToken: "tok2",
      referral: {
        referralCode: "abcd1234",
        referralUrl: "https://ntrust.ing/?ref=abcd1234",
        pendingReferralsCount: 0,
        verifiedReferralsCount: 0,
      },
    });
    assert.ok(fresh);
    assert.equal(fresh!.unsubscribeToken, "tok2");
  });

  it("sends one message when delivery is configured for a new signup payload", async () => {
    const sent: string[] = [];
    __testSetDeliverOverride(async (email) => {
      sent.push(email.to);
    });

    const payload = {
      email: "new@example.com",
      segment: "tester" as const,
      unsubscribeToken: "token-1",
    };

    const result = await sendWaitlistConfirmationEmail(payload);

    assert.equal(result.sent, true);
    assert.deepEqual(sent, ["new@example.com"]);
  });

  it("runWaitlistConfirmationAfterSend resolves after delivery (after() must return this promise)", async () => {
    let finished = false;
    __testSetDeliverOverride(async () => {
      await Promise.resolve();
      finished = true;
    });

    const payload = {
      email: "new@example.com",
      segment: "brand" as const,
      unsubscribeToken: "token-2",
    };

    await runWaitlistConfirmationAfterSend(payload);
    assert.equal(finished, true);
  });

  it("no-ops deliverEmail when RESEND_API_KEY is missing and override is unset", async () => {
    const result = await deliverEmail({
      to: "x@example.com",
      subject: "hi",
      html: "<p>hi</p>",
      text: "hi",
    });
    assert.deepEqual(result, { sent: false, reason: "missing_api_key" });
  });
});