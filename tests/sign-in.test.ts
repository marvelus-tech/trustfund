import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { signInRedirectPath, validateNextPath } from "../src/lib/sign-in.ts";

describe("validateNextPath", () => {
  it("defaults missing values to /dashboard", () => {
    assert.equal(validateNextPath(undefined), "/dashboard");
    assert.equal(validateNextPath(""), "/dashboard");
  });

  it("allows same-origin paths", () => {
    assert.equal(validateNextPath("/forms"), "/forms");
    assert.equal(validateNextPath("/brand/studies/new"), "/brand/studies/new");
  });

  it("blocks open redirects", () => {
    assert.equal(validateNextPath("//evil.test/phish"), "/dashboard");
    assert.equal(validateNextPath("https://evil.test"), "/dashboard");
    assert.equal(validateNextPath("/login?next=//evil.test"), "/login?next=//evil.test");
  });
});

describe("signInRedirectPath", () => {
  it("builds /sign-in with encoded next", () => {
    assert.equal(signInRedirectPath("/forms"), "/sign-in?next=%2Fforms");
  });
});