import { randomBytes } from "node:crypto";

export { DEFAULT_FORM_TITLE, isDefaultFormTitle, isPlaceholderFormSlug } from "./slug-shared";

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = randomBytes(3).toString("hex");
  return `${base || "form"}-${suffix}`;
}