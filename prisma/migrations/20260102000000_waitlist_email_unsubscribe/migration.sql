-- AlterTable
ALTER TABLE "waitlist_leads" ADD COLUMN     "email_unsubscribed_at" TIMESTAMP(3),
ADD COLUMN     "email_unsubscribe_token" TEXT;

-- Backfill tokens for existing rows (app generates tokens for new rows).
UPDATE "waitlist_leads"
SET "email_unsubscribe_token" = replace(gen_random_uuid()::text, '-', '')
WHERE "email_unsubscribe_token" IS NULL;

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_leads_email_unsubscribe_token_key" ON "waitlist_leads"("email_unsubscribe_token");