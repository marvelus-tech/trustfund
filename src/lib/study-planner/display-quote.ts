import {
  GROWTH_PACK_TESTERS,
  GROWTH_PACK_USDC,
  PER_TESTER_USDC,
  STARTER_PACK_TESTERS,
  STARTER_PACK_USDC,
} from "./pricing";

export type PlannerPackChoice = "per_tester" | "starter" | "growth";

export function plannerLineItems(count: number, pack: PlannerPackChoice): { label: string; amount: number }[] {
  if (pack === "starter") {
    return [{ label: `Starter Pack (${STARTER_PACK_TESTERS} testers)`, amount: STARTER_PACK_USDC }];
  }
  if (pack === "growth") {
    return [{ label: `Growth Pack (${GROWTH_PACK_TESTERS} testers)`, amount: GROWTH_PACK_USDC }];
  }
  return [
    {
      label: `${count} session${count === 1 ? "" : "s"} × $${PER_TESTER_USDC.toFixed(2)}`,
      amount: count * PER_TESTER_USDC,
    },
  ];
}

export function plannerTotalUsdc(count: number, pack: PlannerPackChoice): number {
  return plannerLineItems(count, pack).reduce((sum, line) => sum + line.amount, 0);
}

export function packParamForHandoff(pack: PlannerPackChoice): "starter" | "growth" | undefined {
  if (pack === "starter") return "starter";
  if (pack === "growth") return "growth";
  return undefined;
}