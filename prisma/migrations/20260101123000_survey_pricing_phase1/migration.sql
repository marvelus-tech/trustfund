-- CreateEnum
CREATE TYPE "FormSurveyTier" AS ENUM ('OWN_AUDIENCE', 'PANEL');

-- AlterTable
ALTER TABLE "users" ADD COLUMN "is_founding" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN "founding_at" TIMESTAMP(3);

-- Backfill: every account that exists before migration is founding.
UPDATE "users" SET "is_founding" = true, "founding_at" = COALESCE("created_at", NOW()) WHERE "is_founding" = false;

-- AlterTable
ALTER TABLE "forms" ADD COLUMN "survey_tier" "FormSurveyTier" NOT NULL DEFAULT 'OWN_AUDIENCE';
ALTER TABLE "forms" ADD COLUMN "response_cap_reached_at" TIMESTAMP(3);
ALTER TABLE "forms" ADD COLUMN "panel_target_responses" INTEGER;
ALTER TABLE "forms" ADD COLUMN "panel_reward_usdc_per_response" DECIMAL(20,6);
ALTER TABLE "forms" ADD COLUMN "panel_study_id" TEXT;