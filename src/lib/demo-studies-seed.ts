import { Decimal } from "@prisma/client/runtime/library";
import { randomBytes } from "crypto";

import { prisma } from "@/lib/db";
import { chainStudyIdToHex } from "@/lib/chain-study-id";
import {
  DEFAULT_PLATFORM_FEE_BPS,
  computeRequiredDepositUsdc,
} from "@/lib/monetization";
import type { StudyCategory } from "@prisma/client";

const DEMO_BRAND_WALLET = "DemoBrand11111111111111111111111111111111";

const DEMO_STUDIES: {
  title: string;
  description: string;
  category: StudyCategory;
  prototypeUrl: string;
  payout: number;
  slots: number;
  minutes: number;
  tasks: { id: string; title: string; instructions: string }[];
}[] = [
  {
    title: "Swap flow walkthrough",
    description: "Think aloud while you complete a token swap on our devnet prototype.",
    category: "DEFI",
    prototypeUrl: "https://jup.ag/swap",
    payout: 25,
    slots: 8,
    minutes: 20,
    tasks: [
      {
        id: "t1",
        title: "Connect wallet",
        instructions: "Connect a wallet and note anything confusing about the connect panel.",
      },
      {
        id: "t2",
        title: "Execute swap",
        instructions: "Swap a small amount and narrate fee disclosure and confirmation steps.",
      },
    ],
  },
  {
    title: "Wallet onboarding first run",
    description: "New-user install and first-send experience.",
    category: "WALLET",
    prototypeUrl: "https://phantom.app/",
    payout: 18,
    slots: 10,
    minutes: 15,
    tasks: [
      {
        id: "t1",
        title: "Create or import",
        instructions: "Walk through onboarding as if you were a first-time user.",
      },
    ],
  },
  {
    title: "Settings IA review",
    description: "Find notification and security settings without guidance.",
    category: "UX",
    prototypeUrl: "https://example.com/prototype/settings",
    payout: 12,
    slots: 6,
    minutes: 12,
    tasks: [
      {
        id: "t1",
        title: "Locate security",
        instructions: "Find where you would change recovery options. Talk through dead ends.",
      },
    ],
  },
];

/** Idempotent devnet demo studies (not production data). */
export async function ensureDemoStudies(): Promise<{ created: number }> {
  let brand = await prisma.user.findUnique({
    where: { walletAddress: DEMO_BRAND_WALLET },
  });
  if (!brand) {
    brand = await prisma.user.create({
      data: {
        walletAddress: DEMO_BRAND_WALLET,
        role: "BRAND",
        displayName: "Demo Brand (dev)",
      },
    });
  }

  let created = 0;
  for (const demo of DEMO_STUDIES) {
    const existing = await prisma.study.findFirst({
      where: { brandId: brand.id, title: demo.title },
    });
    if (existing) {
      continue;
    }
    const payout = new Decimal(demo.payout);
    const required = computeRequiredDepositUsdc(
      demo.slots,
      payout,
      DEFAULT_PLATFORM_FEE_BPS,
    );
    await prisma.study.create({
      data: {
        brandId: brand.id,
        title: demo.title,
        description: demo.description,
        category: demo.category,
        prototypeUrl: demo.prototypeUrl,
        tasks: demo.tasks,
        totalSlots: demo.slots,
        slotsFilled: 0,
        payoutUsdcPerTester: payout,
        requiredDepositUsdc: required,
        fundedAmountUsdc: required,
        status: "ACTIVE",
        estimatedMinutes: demo.minutes,
        chainStudyId: chainStudyIdToHex(randomBytes(16)),
      },
    });
    created += 1;
  }
  return { created };
}