import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isWaitlistPublicTeamMarketing } from "../src/lib/waitlist-public-routes";

describe("waitlist public routes", () => {
  it("allows /brand marketing during waitlist", () => {
    assert.equal(isWaitlistPublicTeamMarketing("/brand"), true);
  });

  it("does not open authenticated brand routes", () => {
    assert.equal(isWaitlistPublicTeamMarketing("/brand/dashboard"), false);
    assert.equal(isWaitlistPublicTeamMarketing("/brand/studies/new"), false);
  });

  it("does not open tester persona routes", () => {
    assert.equal(isWaitlistPublicTeamMarketing("/tester"), false);
    assert.equal(isWaitlistPublicTeamMarketing("/tester/feed"), false);
  });
});