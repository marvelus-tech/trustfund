import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { PRODUCT_TYPES, STUDY_GOALS } from "../src/lib/study-planner/enums.ts";
import { assertNoBannedTerms, findBannedTerms } from "../src/lib/study-planner/banned-terms.ts";
import { createStudyHandoffLink } from "../src/lib/study-planner/handoff.ts";
import { screenerIncludesNewUsers } from "../src/lib/study-planner/screener.ts";
import { scopeSolanaStudy } from "../src/lib/study-planner/scope.ts";
import {
  STUDY_PLANNER_TOOL_NAMES,
  runStudyPlannerTool,
} from "../src/lib/study-planner/run-tool.ts";

function scanOutput(text: string) {
  const hits = findBannedTerms(text);
  assert.equal(hits.length, 0, `banned terms: ${hits.join(", ")} in:\n${text.slice(0, 400)}`);
}

describe("study planner tools", () => {
  for (const tool of STUDY_PLANNER_TOOL_NAMES) {
    it(`runs ${tool} without banned terms`, () => {
      const args = sampleArgs(tool);
      const result = runStudyPlannerTool(tool, args);
      scanOutput(result.text);
      assertNoBannedTerms(result.text);
    });
  }

  it("scopes every product and goal combination", () => {
    for (const product_type of PRODUCT_TYPES) {
      for (const goal of STUDY_GOALS) {
        const result = runStudyPlannerTool("scope_solana_study", { product_type, goal });
        scanOutput(result.text);
        const structured = result.structured as { tasks: string[] };
        assert.ok(structured.tasks.length >= 5);
      }
    }
  });

  it("forgives sloppy quote inputs", () => {
    const cases = [0, -3, "five", 500, "11 testers", null];
    for (const tester_count of cases) {
      const result = runStudyPlannerTool("quote_study_budget", { tester_count });
      scanOutput(result.text);
      const structured = result.structured as { tester_count: number };
      assert.ok(structured.tester_count >= 1);
      assert.ok(structured.tester_count <= 50);
    }
  });

  it("audit handles empty and oversized scripts gracefully", () => {
    const empty = runStudyPlannerTool("audit_test_script", { script: "" });
    scanOutput(empty.text);
    assert.ok(empty.text.includes("Paste your draft"));

    const big = "1. Connect wallet\n".repeat(800);
    const huge = runStudyPlannerTool("audit_test_script", { script: big });
    scanOutput(huge.text);
  });

  it("method copy uses desktop browser wording", () => {
    const scope = scopeSolanaStudy({ product_type: "dex", goal: "swap" });
    assert.ok(scope.method.toLowerCase().includes("desktop browser"));
    assert.equal(/chrome/i.test(scope.method), false);
  });

  it("new_to_solana screener does not exclude newcomers", () => {
    const scope = scopeSolanaStudy({
      product_type: "wallet",
      goal: "onboarding",
      user_segment: "new_to_solana",
    });
    assert.equal(screenerIncludesNewUsers(scope.screener_criteria), true);
    const joined = scope.screener_criteria.join(" ").toLowerCase();
    assert.equal(joined.includes("not brand new"), false);
  });

  it("web planner handoff uses site attribution", () => {
    const result = createStudyHandoffLink({
      product_type: "dex",
      goal: "swap",
      tester_count: 12,
      attribution: "study_planner_web",
    });
    assert.ok(result.url.includes("src=study-planner"));
    assert.ok(result.url.includes("utm_source=ntrust_site"));
    assert.equal(result.url.includes("src=chatgpt"), false);
  });

  it("handoff link uses brand waitlist params", () => {
    const result = runStudyPlannerTool("create_study_handoff_link", {
      product_type: "dex",
      goal: "swap",
      tester_count: 5,
    });
    scanOutput(result.text);
    const url = (result.structured as { url: string }).url;
    assert.ok(url.includes("segment=brand"));
    assert.ok(url.includes("utm_source=chatgpt"));
    assert.ok(url.includes("utm_campaign=study_planner"));
    assert.ok(url.includes("#waitlist"));
    assert.equal(url.includes("/money-map"), false);
  });
});

function sampleArgs(tool: (typeof STUDY_PLANNER_TOOL_NAMES)[number]): Record<string, unknown> {
  switch (tool) {
    case "scope_solana_study":
      return { product_type: "wallet", goal: "onboarding" };
    case "quote_study_budget":
      return { tester_count: 6, pack: "auto", founding_interest: true };
    case "audit_test_script":
      return {
        script:
          "1. Simply connect your wallet.\n2. Do you like the swap UI?\n3. Click the blue Swap button.",
      };
    case "create_study_handoff_link":
      return { product_type: "blink", goal: "general_feedback", scope_id: "abc123" };
    default:
      return {};
  }
}