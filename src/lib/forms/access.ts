import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth-server";

export async function requireFormOwner(formId: string) {
  const session = await getSession();
  if (!session) return { error: "unauthorized" as const };

  const form = await prisma.form.findFirst({
    where: { id: formId, deletedAt: null },
  });
  if (!form) return { error: "not_found" as const };
  if (form.ownerId !== session.sub) return { error: "forbidden" as const };

  return { session, form };
}

export async function requireSignedIn() {
  const session = await getSession();
  if (!session) return null;
  return session;
}