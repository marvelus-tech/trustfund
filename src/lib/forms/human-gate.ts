import type { Form } from "@prisma/client";

import { getSession, roleCanAccessTester } from "@/lib/auth-server";

export type HumanGateResult =
  | { ok: true; userId: string; wallet: string }
  | { ok: false; code: "sign_in_required" | "tester_required" | "agent_blocked"; message: string };

const AGENT_SOURCE_PREFIX = "agent";

export function formRequiresHumanSession(form: Pick<Form, "humanOnly" | "kind">): boolean {
  return form.humanOnly || form.kind === "STUDY";
}

export function agentSubmissionAllowed(
  form: Pick<Form, "humanOnly" | "kind" | "agentSubmitEnabled">,
): boolean {
  if (form.kind === "STUDY" || form.humanOnly) return false;
  return form.agentSubmitEnabled;
}

export async function assertHumanRespondent(
  form: Pick<Form, "humanOnly" | "kind">,
  opts?: { source?: string; userAgent?: string | null },
): Promise<HumanGateResult> {
  if (!formRequiresHumanSession(form)) {
    return { ok: true, userId: "", wallet: "" };
  }

  const source = (opts?.source ?? "web").toLowerCase();
  if (source.startsWith(AGENT_SOURCE_PREFIX)) {
    return {
      ok: false,
      code: "agent_blocked",
      message: "This study requires a signed-in human tester.",
    };
  }

  const ua = opts?.userAgent?.toLowerCase() ?? "";
  if (ua.includes("gptbot") || ua.includes("claudebot") || ua.includes("cursorbot")) {
    return {
      ok: false,
      code: "agent_blocked",
      message: "Automated clients cannot submit this form.",
    };
  }

  const session = await getSession();
  if (!session) {
    return {
      ok: false,
      code: "sign_in_required",
      message: "Sign in with your tester wallet to continue.",
    };
  }
  if (!roleCanAccessTester(session.role)) {
    return {
      ok: false,
      code: "tester_required",
      message: "A tester wallet session is required for this study.",
    };
  }

  return { ok: true, userId: session.sub, wallet: session.wallet };
}