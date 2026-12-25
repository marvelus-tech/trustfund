-- AlterTable
ALTER TABLE "waitlist_leads" ADD COLUMN     "utm_source" TEXT,
ADD COLUMN     "utm_medium" TEXT,
ADD COLUMN     "utm_campaign" TEXT,
ADD COLUMN     "handoff_product" TEXT,
ADD COLUMN     "handoff_goal" TEXT,
ADD COLUMN     "handoff_user_segment" TEXT,
ADD COLUMN     "handoff_tester_count" INTEGER,
ADD COLUMN     "handoff_pack" TEXT,
ADD COLUMN     "handoff_scope_id" TEXT;