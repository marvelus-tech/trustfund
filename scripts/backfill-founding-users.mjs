/**
 * Idempotent founding backfill after `prisma db push` (migration SQL is not run in prod).
 * Marks existing users who are not yet founding; new post-launch signups stay false.
 */
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

try {
  const updated = await prisma.$executeRaw`
    UPDATE users
    SET is_founding = true,
        founding_at = COALESCE(founding_at, created_at)
    WHERE is_founding = false
  `;
  console.log(`[backfill-founding] updated rows: ${String(updated)}`);
} finally {
  await prisma.$disconnect();
}