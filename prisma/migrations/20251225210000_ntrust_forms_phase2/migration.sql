-- nTrust Forms Phase 2: media assets, wallet proof, study linkage support

ALTER TABLE "form_submissions" ADD COLUMN IF NOT EXISTS "wallet_proof" JSONB;

CREATE TABLE IF NOT EXISTS "form_media_assets" (
    "id" TEXT NOT NULL,
    "submission_id" TEXT NOT NULL,
    "block_key" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "storage_key" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "bytes" BIGINT,
    "duration_seconds" INTEGER,
    "transcript" TEXT,
    "transcript_state" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_media_assets_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "form_media_assets_submission_id_idx" ON "form_media_assets"("submission_id");

ALTER TABLE "form_media_assets" DROP CONSTRAINT IF EXISTS "form_media_assets_submission_id_fkey";
ALTER TABLE "form_media_assets" ADD CONSTRAINT "form_media_assets_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "form_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE IF NOT EXISTS "form_wallet_proof_nonces" (
    "id" TEXT NOT NULL,
    "form_id" TEXT NOT NULL,
    "submission_id" TEXT NOT NULL,
    "nonce" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "used" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_wallet_proof_nonces_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "form_wallet_proof_nonces_submission_id_key" ON "form_wallet_proof_nonces"("submission_id");
CREATE UNIQUE INDEX IF NOT EXISTS "form_wallet_proof_nonces_nonce_key" ON "form_wallet_proof_nonces"("nonce");
CREATE INDEX IF NOT EXISTS "form_wallet_proof_nonces_form_id_idx" ON "form_wallet_proof_nonces"("form_id");

ALTER TABLE "form_wallet_proof_nonces" DROP CONSTRAINT IF EXISTS "form_wallet_proof_nonces_submission_id_fkey";
ALTER TABLE "form_wallet_proof_nonces" ADD CONSTRAINT "form_wallet_proof_nonces_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "form_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;