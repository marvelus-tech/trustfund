export type StudyPlannerToolName =
  | "scope_solana_study"
  | "quote_study_budget"
  | "audit_test_script"
  | "create_study_handoff_link";

export type TelemetryOutcome = "ok" | "defaulted" | "protocol_error";

export type StudyPlannerTelemetryEvent = {
  tool: StudyPlannerToolName;
  latencyMs: number;
  outcome: TelemetryOutcome;
  defaulted: boolean;
  /** Hour-rounded UTC timestamp (ISO). */
  hour: string;
};

function hourBucket(date = new Date()): string {
  const d = new Date(date);
  d.setUTCMinutes(0, 0, 0);
  return d.toISOString();
}

/** Minimal telemetry: no script text, prompts, or identifiers. */
export function recordStudyPlannerTelemetry(event: StudyPlannerTelemetryEvent): void {
  const payload = {
    studyPlanner: true,
    ...event,
  };
  if (process.env.NODE_ENV === "test") return;
  console.info(JSON.stringify(payload));
}

export function withTelemetry<T>(
  tool: StudyPlannerToolName,
  defaulted: boolean,
  fn: () => T,
): T {
  const start = Date.now();
  try {
    const result = fn();
    recordStudyPlannerTelemetry({
      tool,
      latencyMs: Date.now() - start,
      outcome: defaulted ? "defaulted" : "ok",
      defaulted,
      hour: hourBucket(),
    });
    return result;
  } catch (err) {
    recordStudyPlannerTelemetry({
      tool,
      latencyMs: Date.now() - start,
      outcome: "protocol_error",
      defaulted,
      hour: hourBucket(),
    });
    throw err;
  }
}