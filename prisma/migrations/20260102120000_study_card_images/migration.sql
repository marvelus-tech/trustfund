-- Optional study cover and brand profile image keys (served when storage bucket exists).
ALTER TABLE "studies" ADD COLUMN IF NOT EXISTS "cover_image_key" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "profile_image_key" TEXT;