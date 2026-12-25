import { redirect } from "next/navigation";

import { requireSignedIn } from "@/lib/forms/access";
import { emptyDraftSchema } from "@/lib/forms/schema";
import { slugifyTitle } from "@/lib/forms/slug";
import { prisma } from "@/lib/db";

export default async function NewFormPage() {
  const session = await requireSignedIn();
  if (!session) redirect("/?next=/forms/new");

  const title = "Untitled form";
  const form = await prisma.form.create({
    data: {
      ownerId: session.sub,
      title,
      slug: slugifyTitle(title),
      draftSchema: emptyDraftSchema(),
    },
  });

  redirect(`/forms/${form.id}/edit`);
}