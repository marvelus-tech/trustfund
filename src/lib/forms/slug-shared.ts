export const DEFAULT_FORM_TITLE = "Untitled form";

/** Slugs minted for new forms before the owner picks a real title. */
export function isPlaceholderFormSlug(slug: string): boolean {
  return /^untitled-form(-[a-f0-9]{6})?$/.test(slug);
}

export function isDefaultFormTitle(title: string): boolean {
  return title.trim() === DEFAULT_FORM_TITLE;
}