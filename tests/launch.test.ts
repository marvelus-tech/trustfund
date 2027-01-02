import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DEFAULT_LAUNCH_AT_ISO,
  formatLaunchCountdownLabel,
  formatLaunchDayMonthYearShort,
  formatLaunchFooterPill,
  formatLaunchTimeEt,
  getLaunchAt,
  getLaunchStatus,
  isLaunchAtExplicitEnv,
  LAUNCH_PUBLIC_TIME_ZONE,
} from "../src/lib/launch.ts";

describe("getLaunchAt", () => {
  const envSnapshot = process.env.NEXT_PUBLIC_LAUNCH_AT;

  it("defaults to 18 Jan 2027 8:00 AM Eastern when env is unset", () => {
    delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    const at = getLaunchAt();
    assert.equal(at.toISOString(), DEFAULT_LAUNCH_AT_ISO);
    assert.equal(DEFAULT_LAUNCH_AT_ISO, "2027-01-18T13:00:00.000Z");
    assert.equal(formatLaunchDayMonthYearShort(at), "18 Jan 2027");
    assert.equal(formatLaunchTimeEt(at), "8:00 AM ET");
    assert.equal(formatLaunchFooterPill(at), "Launching 18 Jan");
    assert.match(formatLaunchCountdownLabel(at), /^LAUNCH 18 JAN · 8:00 AM ET$/);
  });

  it("respects explicit NEXT_PUBLIC_LAUNCH_AT", () => {
    process.env.NEXT_PUBLIC_LAUNCH_AT = "2030-06-01T12:00:00.000Z";
    assert.equal(getLaunchAt().toISOString(), "2030-06-01T12:00:00.000Z");
    assert.equal(isLaunchAtExplicitEnv(), true);
  });

  it("footer-style label uses US Eastern calendar date, not UTC or viewer locale", () => {
    delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    process.env.NEXT_PUBLIC_BUILD_TIMESTAMP = "2026-12-19T00:00:00.000Z";
    const at = getLaunchAt();
    assert.equal(formatLaunchFooterPill(at), "Launching 18 Jan");
    assert.equal(getLaunchStatus(Date.parse("2026-12-19T00:00:00.000Z")).launchAt, DEFAULT_LAUNCH_AT_ISO);

  });

  it("pins display date to America/New_York when UTC calendar day is ahead of Eastern", () => {
    const eveningUtc = new Date("2027-01-19T02:00:00.000Z");
    assert.equal(
      eveningUtc.toLocaleString("en-GB", { day: "numeric", timeZone: "UTC" }),
      "19",
    );
    assert.equal(formatLaunchDayMonthYearShort(eveningUtc), "18 Jan 2027");
    assert.equal(LAUNCH_PUBLIC_TIME_ZONE, "America/New_York");
  });

  it("cleanup", () => {
    if (envSnapshot === undefined) delete process.env.NEXT_PUBLIC_LAUNCH_AT;
    else process.env.NEXT_PUBLIC_LAUNCH_AT = envSnapshot;
  });
});