-- nTrust Forms Phase 3: webhooks and delivery log

CREATE TABLE "form_webhooks" (
    "id" TEXT NOT NULL,
    "form_id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "signing_secret" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "form_webhooks_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "form_webhook_deliveries" (
    "id" TEXT NOT NULL,
    "webhook_id" TEXT NOT NULL,
    "submission_id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "last_error" TEXT,
    "http_status" INTEGER,
    "next_attempt" TIMESTAMP(3),
    "delivered_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_webhook_deliveries_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "form_webhooks_form_id_idx" ON "form_webhooks"("form_id");

CREATE INDEX "form_webhook_deliveries_webhook_id_idx" ON "form_webhook_deliveries"("webhook_id");

CREATE INDEX "form_webhook_deliveries_status_next_attempt_idx" ON "form_webhook_deliveries"("status", "next_attempt");

ALTER TABLE "form_webhooks" ADD CONSTRAINT "form_webhooks_form_id_fkey" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "form_webhook_deliveries" ADD CONSTRAINT "form_webhook_deliveries_webhook_id_fkey" FOREIGN KEY ("webhook_id") REFERENCES "form_webhooks"("id") ON DELETE CASCADE ON UPDATE CASCADE;