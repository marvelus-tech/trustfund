import { z } from "zod";

export const FORM_SCHEMA_VERSION = 1;

export const blockTypeSchema = z.enum([
  "welcome",
  "short_text",
  "long_text",
  "single_choice",
  "multiple_choice",
  "yes_no",
  "opinion_scale",
  "nps",
  "csat",
  "rating",
  "matrix",
  "number",
  "date",
  "email",
  "url",
  "statement",
  "thank_you",
  "prototype_task",
  "media_reaction",
  "wallet_proof",
  "study_reward",
]);

export type BlockType = z.infer<typeof blockTypeSchema>;

const baseBlock = {
  key: z.string().min(1).max(64),
  required: z.boolean().optional(),
};

const choiceOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1).max(500),
  description: z.string().max(500).optional(),
});

const scaleLabelsSchema = z.object({
  low: z.string().max(120).optional(),
  high: z.string().max(120).optional(),
});

export const welcomeBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("welcome"),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).optional(),
  estimatedMinutes: z.number().int().min(1).max(180).optional(),
  buttonLabel: z.string().max(80).optional(),
});

export const shortTextBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("short_text"),
  title: z.string().min(1).max(300),
  placeholder: z.string().max(200).optional(),
  maxLength: z.number().int().min(1).max(500).optional(),
});

export const longTextBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("long_text"),
  title: z.string().min(1).max(300),
  placeholder: z.string().max(200).optional(),
  maxLength: z.number().int().min(1).max(10000).optional(),
});

export const singleChoiceBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("single_choice"),
  title: z.string().min(1).max(300),
  options: z.array(choiceOptionSchema).min(2).max(20),
  shuffle: z.boolean().optional(),
  allowOther: z.boolean().optional(),
});

export const multipleChoiceBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("multiple_choice"),
  title: z.string().min(1).max(300),
  options: z.array(choiceOptionSchema).min(2).max(20),
  shuffle: z.boolean().optional(),
  allowOther: z.boolean().optional(),
  minSelections: z.number().int().min(0).optional(),
  maxSelections: z.number().int().min(1).optional(),
});

export const yesNoBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("yes_no"),
  title: z.string().min(1).max(300),
});

export const opinionScaleBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("opinion_scale"),
  title: z.string().min(1).max(300),
  min: z.number().int().default(1),
  max: z.number().int().default(5),
  labels: scaleLabelsSchema.optional(),
});

export const npsBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("nps"),
  title: z.string().min(1).max(300),
});

export const csatBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("csat"),
  title: z.string().min(1).max(300),
});

export const ratingBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("rating"),
  title: z.string().min(1).max(300),
  max: z.number().int().min(3).max(10).default(5),
  style: z.enum(["stars", "numbers"]).default("stars"),
});

export const matrixBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("matrix"),
  title: z.string().min(1).max(300),
  rows: z.array(z.object({ id: z.string(), label: z.string().min(1).max(200) })).min(1).max(15),
  columns: z.array(z.object({ id: z.string(), label: z.string().min(1).max(200) })).min(2).max(10),
});

export const numberBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("number"),
  title: z.string().min(1).max(300),
  min: z.number().optional(),
  max: z.number().optional(),
});

export const dateBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("date"),
  title: z.string().min(1).max(300),
  min: z.string().optional(),
  max: z.string().optional(),
});

export const emailBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("email"),
  title: z.string().min(1).max(300),
  placeholder: z.string().max(200).optional(),
});

export const urlBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("url"),
  title: z.string().min(1).max(300),
  placeholder: z.string().max(200).optional(),
});

export const statementBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("statement"),
  title: z.string().min(1).max(300),
  body: z.string().max(4000).optional(),
});

const thankYouHrefSchema = z
  .string()
  .min(1)
  .max(500)
  .refine((v) => v.startsWith("/") || v.startsWith("http://") || v.startsWith("https://"), {
    message: "Href must be a path or absolute URL",
  });

export const thankYouChoiceSchema = z.object({
  label: z.string().min(1).max(120),
  helper: z.string().max(200).optional(),
  /** Fixed destination when set (skips waitlist/live pair). */
  href: thankYouHrefSchema.optional(),
  waitlistHref: thankYouHrefSchema.optional(),
  liveHref: thankYouHrefSchema.optional(),
});

export type ThankYouChoice = z.infer<typeof thankYouChoiceSchema>;

export const thankYouBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("thank_you"),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).optional(),
  /** Legacy single secondary-style button; used when dual choices are not set. */
  linkHref: z.string().url().optional(),
  linkLabel: z.string().max(120).optional(),
  primaryChoice: thankYouChoiceSchema.optional(),
  secondaryChoice: thankYouChoiceSchema.optional(),
});

const prototypeTargetSchema = z.object({
  kind: z.enum(["url", "figma"]),
  href: z.string().url(),
});

export const prototypeFollowUpSchema = z.enum(["completion", "difficulty", "confusion"]);

export const prototypeTaskBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("prototype_task"),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).optional(),
  target: prototypeTargetSchema,
  followUps: z.array(prototypeFollowUpSchema).max(3).optional(),
});

export const mediaReactionBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("media_reaction"),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).optional(),
  captureMode: z.enum(["mic", "webcam", "screen"]).default("mic"),
  minSeconds: z.number().int().min(30).max(90).default(30),
  maxSeconds: z.number().int().min(30).max(90).default(90),
});

export const walletProofBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("wallet_proof"),
  title: z.string().min(1).max(300),
  body: z.string().max(2000).optional(),
  requireEligibility: z.boolean().optional(),
});

export const studyRewardBlockSchema = z.object({
  ...baseBlock,
  type: z.literal("study_reward"),
  title: z.string().min(1).max(300).default("Your reward"),
  body: z.string().max(2000).optional(),
});

export const formBlockSchema = z.discriminatedUnion("type", [
  welcomeBlockSchema,
  shortTextBlockSchema,
  longTextBlockSchema,
  singleChoiceBlockSchema,
  multipleChoiceBlockSchema,
  yesNoBlockSchema,
  opinionScaleBlockSchema,
  npsBlockSchema,
  csatBlockSchema,
  ratingBlockSchema,
  matrixBlockSchema,
  numberBlockSchema,
  dateBlockSchema,
  emailBlockSchema,
  urlBlockSchema,
  statementBlockSchema,
  thankYouBlockSchema,
  prototypeTaskBlockSchema,
  mediaReactionBlockSchema,
  walletProofBlockSchema,
  studyRewardBlockSchema,
]);

export type FormBlock = z.infer<typeof formBlockSchema>;

export const logicOperatorSchema = z.enum([
  "equals",
  "not_equals",
  "contains",
  "greater_than",
  "less_than",
  "is_answered",
  "is_empty",
]);

export const logicWhenSchema = z.object({
  block: z.string().min(1),
  op: logicOperatorSchema,
  value: z.union([z.string(), z.number(), z.boolean()]).optional(),
});

export const logicThenSchema = z.union([
  z.object({ jump: z.string().min(1) }),
  z.object({ show: z.string().min(1) }),
  z.object({ end: z.literal(true) }),
]);

export const logicRuleSchema = z.object({
  id: z.string().min(1).optional(),
  when: logicWhenSchema,
  then: logicThenSchema,
});

export type LogicRule = z.infer<typeof logicRuleSchema>;

export const formLayoutSchema = z.enum(["FOCUSED_FLOW", "STUDY_SHEET"]);

export const formDraftSchema = z.object({
  schemaVersion: z.literal(FORM_SCHEMA_VERSION),
  layout: formLayoutSchema,
  blocks: z.array(formBlockSchema).min(1),
  logic: z.array(logicRuleSchema).default([]),
});

export type FormDraftSchema = z.infer<typeof formDraftSchema>;

export function emptyDraftSchema(layout: z.infer<typeof formLayoutSchema> = "FOCUSED_FLOW"): FormDraftSchema {
  return {
    schemaVersion: FORM_SCHEMA_VERSION,
    layout,
    blocks: [
      {
        key: "welcome_1",
        type: "welcome",
        title: "Welcome",
        body: "Tell us what you think. This takes about 5 minutes.",
        estimatedMinutes: 5,
        buttonLabel: "Start",
      },
      {
        key: "thanks_1",
        type: "thank_you",
        title: "Thank you",
        body: "We appreciate your time.",
      },
    ],
    logic: [],
  };
}

export function parseFormDraft(input: unknown): FormDraftSchema {
  return formDraftSchema.parse(input);
}

export function safeParseFormDraft(input: unknown) {
  return formDraftSchema.safeParse(input);
}