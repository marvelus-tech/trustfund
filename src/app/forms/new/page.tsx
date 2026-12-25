import { redirect } from "next/navigation";

import { NewFormStart } from "@/app/forms/new/NewFormStart";
import { requireSignedIn } from "@/lib/forms/access";

export default async function NewFormPage() {
  const session = await requireSignedIn();
  if (!session) redirect("/?next=/forms/new");

  return <NewFormStart />;
}