import { z } from "zod";

export const waitlistSegmentSchema = z.enum(["tester", "brand"]);
export type WaitlistSegmentInput = z.infer<typeof waitlistSegmentSchema>;

export const waitlistSubmitSchema = z.object({
  email: z.string().trim().email().max(320),
  segment: waitlistSegmentSchema,
  name: z.string().trim().max(120).optional(),
  company: z.string().trim().max(160).optional(),
  whatToTest: z.string().trim().max(500).optional(),
  /** Honeypot — bots fill this; server ignores non-empty values. */
  website: z.string().optional(),
  source: z.string().trim().max(80).optional(),
  utmSource: z.string().trim().max(80).optional(),
  utmMedium: z.string().trim().max(80).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  handoffProduct: z.string().trim().max(40).optional(),
  handoffGoal: z.string().trim().max(40).optional(),
  handoffUserSegment: z.string().trim().max(40).optional(),
  handoffTesterCount: z.coerce.number().int().min(1).max(50).optional(),
  handoffPack: z.string().trim().max(20).optional(),
  handoffScopeId: z.string().trim().max(64).optional(),
  /** Tester referral code from ?ref= or sessionStorage; ignored for brand segment. */
  referredByCode: z.string().trim().max(8).optional(),
});

export type WaitlistSubmitInput = z.infer<typeof waitlistSubmitSchema>;