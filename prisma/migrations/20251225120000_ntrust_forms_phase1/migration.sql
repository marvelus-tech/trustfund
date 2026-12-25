-- CreateEnum
CREATE TYPE "FormKind" AS ENUM ('STANDALONE', 'STUDY');

-- CreateEnum
CREATE TYPE "FormStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "FormLayout" AS ENUM ('FOCUSED_FLOW', 'STUDY_SHEET');

-- CreateEnum
CREATE TYPE "FormSubmissionStatus" AS ENUM ('PARTIAL', 'COMPLETE', 'FLAGGED');

-- CreateTable
CREATE TABLE "forms" (
    "id" TEXT NOT NULL,
    "owner_id" TEXT NOT NULL,
    "study_id" TEXT,
    "kind" "FormKind" NOT NULL DEFAULT 'STANDALONE',
    "status" "FormStatus" NOT NULL DEFAULT 'DRAFT',
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "layout" "FormLayout" NOT NULL DEFAULT 'FOCUSED_FLOW',
    "draft_schema" JSONB NOT NULL,
    "draft_revision" INTEGER NOT NULL DEFAULT 0,
    "published_version_id" TEXT,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "agent_submit_enabled" BOOLEAN NOT NULL DEFAULT false,
    "human_only" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "deleted_at" TIMESTAMP(3),

    CONSTRAINT "forms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_versions" (
    "id" TEXT NOT NULL,
    "form_id" TEXT NOT NULL,
    "version_number" INTEGER NOT NULL,
    "schema_version" INTEGER NOT NULL DEFAULT 1,
    "snapshot" JSONB NOT NULL,
    "published_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_versions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_submissions" (
    "id" TEXT NOT NULL,
    "form_id" TEXT NOT NULL,
    "version_id" TEXT NOT NULL,
    "study_submission_id" TEXT,
    "respondent_user_id" TEXT,
    "status" "FormSubmissionStatus" NOT NULL DEFAULT 'PARTIAL',
    "source" TEXT NOT NULL DEFAULT 'web',
    "resume_token_hash" TEXT NOT NULL,
    "last_block_key" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),
    "duration_ms" INTEGER,
    "ip_hash" TEXT,
    "user_agent" TEXT,

    CONSTRAINT "form_submissions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_answers" (
    "id" TEXT NOT NULL,
    "submission_id" TEXT NOT NULL,
    "block_key" TEXT NOT NULL,
    "block_type" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "text_value" TEXT,
    "answered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_answers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "form_events" (
    "id" TEXT NOT NULL,
    "form_id" TEXT NOT NULL,
    "submission_id" TEXT,
    "version_id" TEXT,
    "type" TEXT NOT NULL,
    "block_key" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "form_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "forms_study_id_key" ON "forms"("study_id");

-- CreateIndex
CREATE UNIQUE INDEX "forms_slug_key" ON "forms"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "forms_published_version_id_key" ON "forms"("published_version_id");

-- CreateIndex
CREATE INDEX "forms_owner_id_idx" ON "forms"("owner_id");

-- CreateIndex
CREATE UNIQUE INDEX "form_versions_form_id_version_number_key" ON "form_versions"("form_id", "version_number");

-- CreateIndex
CREATE UNIQUE INDEX "form_submissions_study_submission_id_key" ON "form_submissions"("study_submission_id");

-- CreateIndex
CREATE UNIQUE INDEX "form_submissions_resume_token_hash_key" ON "form_submissions"("resume_token_hash");

-- CreateIndex
CREATE INDEX "form_submissions_form_id_status_idx" ON "form_submissions"("form_id", "status");

-- CreateIndex
CREATE UNIQUE INDEX "form_answers_submission_id_block_key_key" ON "form_answers"("submission_id", "block_key");

-- CreateIndex
CREATE INDEX "form_answers_block_key_idx" ON "form_answers"("block_key");

-- CreateIndex
CREATE INDEX "form_events_form_id_type_idx" ON "form_events"("form_id", "type");

-- AddForeignKey
ALTER TABLE "forms" ADD CONSTRAINT "forms_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms" ADD CONSTRAINT "forms_study_id_fkey" FOREIGN KEY ("study_id") REFERENCES "studies"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forms" ADD CONSTRAINT "forms_published_version_id_fkey" FOREIGN KEY ("published_version_id") REFERENCES "form_versions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_versions" ADD CONSTRAINT "form_versions_form_id_fkey" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_form_id_fkey" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_version_id_fkey" FOREIGN KEY ("version_id") REFERENCES "form_versions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_submissions" ADD CONSTRAINT "form_submissions_study_submission_id_fkey" FOREIGN KEY ("study_submission_id") REFERENCES "submissions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_answers" ADD CONSTRAINT "form_answers_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "form_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_events" ADD CONSTRAINT "form_events_form_id_fkey" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "form_events" ADD CONSTRAINT "form_events_submission_id_fkey" FOREIGN KEY ("submission_id") REFERENCES "form_submissions"("id") ON DELETE CASCADE ON UPDATE CASCADE;