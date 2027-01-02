-- AlterTable
ALTER TABLE "waitlist_leads" ADD COLUMN     "email_unsubscribed_at" TIMESTAMP(3),
ADD COLUMN     "email_unsubscribe_token" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "waitlist_leads_email_unsubscribe_token_key" ON "waitlist_leads"("email_unsubscribe_token");