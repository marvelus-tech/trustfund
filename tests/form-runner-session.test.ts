import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { dedupeStartSession } from "../src/lib/forms/runner-session.ts";

describe("form runner session", () => {
  it("dedupes concurrent /start calls into one in-flight request", async () => {
    let starts = 0;
    const api = {
      start: async () => {
        starts += 1;
        await new Promise((r) => setTimeout(r, 30));
        return "token_a";
      },
    };

    const lock = dedupeStartSession();
    const [a, b] = await Promise.all([lock.run(api.start), lock.run(api.start)]);
    assert.equal(a, "token_a");
    assert.equal(b, "token_a");
    assert.equal(starts, 1);

    assert.equal(await lock.run(api.start), "token_a");
    assert.equal(starts, 1);
  });
});