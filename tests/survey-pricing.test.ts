import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import {
  buildResponseCapSnapshot,
  isOwnAudienceFreeSurvey,
  isSurveyPricingEnforced,
  ownAudienceResponseCap,
} from "../src/lib/forms/survey-pricing.ts";
import { getLaunchStatus } from "../src/lib/launch.ts";
import {
  FOUNDING_OWN_AUDIENCE_RESPONSE_CAP,
  FREE_OWN_AUDIENCE_RESPONSE_CAP,
} from "../src/lib/forms/survey-pricing-constants.ts";

const envSnapshot = { ...process.env };

afterEach(() => {
  process.env.NEXT_PUBLIC_LAUNCH_MODE = envSnapshot.NEXT_PUBLIC_LAUNCH_MODE;
  process.env.NEXT_PUBLIC_LAUNCH_AT = envSnapshot.NEXT_PUBLIC_LAUNCH_AT;
  process.env.NEXT_PUBLIC_BUILD_TIMESTAMP = envSnapshot.NEXT_PUBLIC_BUILD_TIMESTAMP;
});

describe("survey pricing launch switch", () => {
  it("is off before launch when mode is waitlist", () => {
    process.env.NEXT_PUBLIC_LAUNCH_MODE = "waitlist";
    process.env.NEXT_PUBLIC_LAUNCH_AT = "2030-01-01T00:00:00.000Z";
    assert.equal(isSurveyPricingEnforced(Date.parse("2029-06-01T00:00:00.000Z")), false);
  });

  it("turns on when launch time passes", () => {
    process.env.NEXT_PUBLIC_LAUNCH_MODE = "waitlist";
    process.env.NEXT_PUBLIC_LAUNCH_AT = "2027-01-15T09:30:00.000Z";
    assert.equal(isSurveyPricingEnforced(Date.parse("2027-01-15T10:00:00.000Z")), true);
    const status = getLaunchStatus(Date.parse("2027-01-15T09:29:00.000Z"));
    assert.equal(status.launched, false);
  });

  it("forces enforcement when NEXT_PUBLIC_LAUNCH_MODE is live", () => {
    process.env.NEXT_PUBLIC_LAUNCH_MODE = "live";
    process.env.NEXT_PUBLIC_LAUNCH_AT = "2030-01-01T00:00:00.000Z";
    assert.equal(isSurveyPricingEnforced(Date.parse("2025-01-01T00:00:00.000Z")), true);
  });
});

describe("own-audience caps", () => {
  it("applies only to standalone own-audience forms", () => {
    assert.equal(
      isOwnAudienceFreeSurvey({ kind: "STANDALONE", surveyTier: "OWN_AUDIENCE" }),
      true,
    );
    assert.equal(isOwnAudienceFreeSurvey({ kind: "STUDY", surveyTier: "OWN_AUDIENCE" }), false);
    assert.equal(
      isOwnAudienceFreeSurvey({ kind: "STANDALONE", surveyTier: "PANEL" }),
      false,
    );
  });

  it("uses founding vs default caps", () => {
    assert.equal(ownAudienceResponseCap({ isFounding: false }), FREE_OWN_AUDIENCE_RESPONSE_CAP);
    assert.equal(ownAudienceResponseCap({ isFounding: true }), FOUNDING_OWN_AUDIENCE_RESPONSE_CAP);
  });

  it("marks cap reached at limit", () => {
    const snap = buildResponseCapSnapshot({
      enforced: true,
      form: {
        kind: "STANDALONE",
        surveyTier: "OWN_AUDIENCE",
        responseCapReachedAt: null,
      },
      owner: { isFounding: false },
      completeCount: FREE_OWN_AUDIENCE_RESPONSE_CAP,
    });
    assert.equal(snap.capReached, true);
    assert.equal(snap.cap, FREE_OWN_AUDIENCE_RESPONSE_CAP);
  });
});