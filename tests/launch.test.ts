import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_LAUNCH_AT_ISO,
  getLaunchAt,
  getLaunchStatus,
  isLaunchAtExplicitEnv,
} from "../src/lib/launch.ts";

describe("getLaunchAt", () => {
  const envSnapshot = process.env.NEXT_PUBLIC_LAUNCH_AT;

  it("defaults to 15 Jan 2027 UTC when env is unset", () => {
    delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    const at = getLaunchAt();
    assert.equal(at.toISOString(), DEFAULT_LAUNCH_AT_ISO);
    assert.equal(at.getUTCDate(), 15);
    assert.equal(
      at.toLocaleString("en-GB", { month: "short", timeZone: "UTC" }),
      "Jan",
    );
  });

  it("respects explicit NEXT_PUBLIC_LAUNCH_AT", () => {
    process.env.NEXT_PUBLIC_LAUNCH_AT = "2030-06-01T12:00:00.000Z";
    assert.equal(getLaunchAt().toISOString(), "2030-06-01T12:00:00.000Z");
    assert.equal(isLaunchAtExplicitEnv(), true);
  });

  it("footer-style label uses the default date, not build + 14 days", () => {
    delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    process.env.NEXT_PUBLIC_BUILD_TIMESTAMP = "2026-12-19T00:00:00.000Z";
    const at = getLaunchAt();
    const day = at.getUTCDate();
    const month = at.toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
    assert.equal(`${day} ${month}`, "15 Jan");
    assert.equal(getLaunchStatus(Date.parse("2026-12-19T00:00:00.000Z")).launchAt, DEFAULT_LAUNCH_AT_ISO);
  });

  it("cleanup", () => {
    if (envSnapshot === undefined) delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    else process.env.NEXT_PUBLIC_LAUNCH_AT = envSnapshot;
  });
});