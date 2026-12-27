import { redirect } from "next/navigation";

import { NewFormStart } from "@/app/forms/new/NewFormStart";
import { requireSignedIn } from "@/lib/forms/access";
import { signInRedirectPath } from "@/lib/sign-in";

export default async function NewFormPage() {
  const session = await requireSignedIn();
  if (!session) redirect(signInRedirectPath("/forms/new"));

  return <NewFormStart />;
}