import { PRODUCT_TYPES, resolveEnum } from "./enums";

export type AuditInput = {
  script?: unknown;
  product_type?: unknown;
};

export type AuditIssue = {
  line: string;
  reason: string;
  suggestion: string;
};

export type AuditResult = {
  clarity_score: number;
  issues: AuditIssue[];
  cleaned_script: string;
  next_step: string;
  notes?: string[];
};

const LEADING_WORDS = /\b(easy|intuitive|simply|just|obviously|clearly)\b/i;
const BIASED = /\b(do you like|wouldn't you agree|don't you think|isn't it)\b/i;
const YES_NO_START = /^(do|does|did|is|are|was|were|can|could|will|would|have|has)\b/i;
const JARGON = /\b(slippage|priority fee|ata\b|rpc\b|seed phrase|approve transaction|sign transaction)\b/i;
const REVEALS_PATH = /\b(blue|green|red)\s+(button|tab|link)\b/i;
const UNSAFE = /\b(seed phrase|recovery phrase|private key|real mainnet|large amount)\b/i;

function splitLines(script: string): string[] {
  return script
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
}

function rewriteLine(line: string): string {
  let out = line.replace(/^\d+[\).\]]\s*/, "");
  out = out.replace(LEADING_WORDS, "").replace(/\s+/g, " ").trim();
  if (YES_NO_START.test(out) && out.endsWith("?")) {
    out = out.replace(/\?+$/, "");
    out = `While you work, narrate: ${out}`;
  }
  if (!out.endsWith(".") && !out.endsWith("?")) out += ".";
  if (!/^try to|^while you|^complete|^open|^connect/i.test(out)) {
    out = `Try to ${out.charAt(0).toLowerCase()}${out.slice(1)}`;
  }
  return out;
}

export function auditTestScript(raw: AuditInput = {}): AuditResult {
  const notes: string[] = [];
  const scriptRaw = raw.script;
  if (scriptRaw === undefined || scriptRaw === null || String(scriptRaw).trim() === "") {
    return {
      clarity_score: 0,
      issues: [],
      cleaned_script: "",
      next_step: "Paste your draft tasks or interview questions so we can audit them.",
      notes: ["Script text is required for an audit."],
    };
  }

  let script = String(scriptRaw);
  if (script.length > 6000) {
    script = script.slice(0, 6000);
    notes.push("Script was trimmed to 6,000 characters.");
  }

  resolveEnum(raw.product_type, PRODUCT_TYPES, "other");

  const lines = splitLines(script);
  const issues: AuditIssue[] = [];
  let penalty = 0;

  for (const line of lines) {
    if (LEADING_WORDS.test(line)) {
      issues.push({
        line,
        reason: "Leading words can bias responses.",
        suggestion: rewriteLine(line),
      });
      penalty += 8;
    }
    if (BIASED.test(line)) {
      issues.push({
        line,
        reason: "Yes or no preference questions reduce useful observations.",
        suggestion: rewriteLine(line),
      });
      penalty += 10;
    }
    if (YES_NO_START.test(line) && line.trim().endsWith("?")) {
      issues.push({
        line,
        reason: "Yes or no questions often work better as think-aloud tasks.",
        suggestion: rewriteLine(line),
      });
      penalty += 6;
    }
    if (JARGON.test(line)) {
      issues.push({
        line,
        reason: "Web3 jargon may confuse newer Solana users.",
        suggestion: line.replace(JARGON, "[plain-language term]"),
      });
      penalty += 5;
    }
    if (REVEALS_PATH.test(line)) {
      issues.push({
        line,
        reason: "Pointing to a specific control reveals the answer.",
        suggestion: "Find where you would start the swap and describe what you expect to happen.",
      });
      penalty += 9;
    }
    if (UNSAFE.test(line)) {
      issues.push({
        line,
        reason: "Never ask for seed phrases or unsafe real funds in usability tests.",
        suggestion: "Use devnet or a small capped amount and never request a seed phrase on camera.",
      });
      penalty += 15;
    }
  }

  const taskLike = lines.filter((l) => l.length > 4);
  if (taskLike.length > 8) {
    issues.push({
      line: `${taskLike.length} tasks detected`,
      reason: "Long scripts increase drop-off past about 15 minutes.",
      suggestion: "Keep to 5 to 7 core tasks and move extras to optional follow-ups.",
    });
    penalty += 12;
  }

  const hasSuccess = /success|complete|goal|criteria/i.test(script);
  if (!hasSuccess) {
    issues.push({
      line: "(overall)",
      reason: "Success criteria are not stated.",
      suggestion: "Add one line per task describing what success looks like.",
    });
    penalty += 5;
  }

  const hasFollowUp = /after|follow|why|what went wrong/i.test(script);
  if (!hasFollowUp) {
    issues.push({
      line: "(overall)",
      reason: "Post-task questions are missing.",
      suggestion: "Add 2 to 3 open questions after the tasks.",
    });
    penalty += 5;
  }

  const cleaned = (issues.length
    ? taskLike.map((l) => rewriteLine(l))
    : taskLike
  )
    .slice(0, 7)
    .map((l, i) => `${i + 1}. ${l}`)
    .join("\n");

  const clarity = Math.max(0, Math.min(100, 92 - penalty));

  return {
    clarity_score: clarity,
    issues,
    cleaned_script: cleaned || script.trim(),
    next_step: "Run the cleaned script with vetted Solana users on nTrust when you are ready.",
    notes: notes.length ? notes : undefined,
  };
}

export function formatAuditText(result: AuditResult): string {
  const lines: string[] = [`Clarity score: ${result.clarity_score}/100`, ""];
  if (result.issues.length) {
    lines.push("Issues");
    for (const issue of result.issues) {
      lines.push(
        `- Original: ${issue.line}`,
        `  Why: ${issue.reason}`,
        `  Suggestion: ${issue.suggestion}`,
        "",
      );
    }
  } else {
    lines.push("No major issues detected.", "");
  }
  lines.push("Cleaned script", result.cleaned_script || "(empty)", "", "Next step", result.next_step);
  if (result.notes?.length) {
    lines.push("", "Notes", ...result.notes.map((n) => `- ${n}`));
  }
  return lines.join("\n");
}