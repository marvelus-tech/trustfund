import { z } from "zod";

const categoryIds = [
  "UX",
  "WALLET",
  "DEFI",
  "NFT",
  "TRADING",
  "OTHER",
] as const;

export const studyTaskSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(200),
  instructions: z.string().min(1).max(4000),
});

export const createStudySchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(8000).optional(),
  category: z.enum(categoryIds).optional(),
  prototypeUrl: z.string().url().max(2048),
  tasks: z.array(studyTaskSchema).min(1).max(50),
  totalSlots: z.coerce.number().int().min(1).max(10_000),
  payoutUsdcPerTester: z.coerce.number().positive().max(1_000_000),
});