#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

process.env.NEXT_PUBLIC_APP_URL ??= "https://ntrust.ing";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "tmp", "email-preview");

const { renderWaitlistBrandEmail } = await import(
  path.join(root, "src/lib/email/templates/waitlist-brand.ts")
);
const { renderWaitlistTesterEmail } = await import(
  path.join(root, "src/lib/email/templates/waitlist-tester.ts")
);
const { buildUnsubscribeUrl } = await import(path.join(root, "src/lib/email/links.ts"));
const { buildReferralUrl } = await import(path.join(root, "src/lib/waitlist-referral.ts"));

const unsub = buildUnsubscribeUrl("offline-preview-token");
const tester = renderWaitlistTesterEmail({
  unsubscribeUrl: unsub,
  referralUrl: buildReferralUrl("offline01"),
});
const brand = renderWaitlistBrandEmail({ unsubscribeUrl: unsub });

await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "waitlist-tester.html"), tester.html);
await writeFile(path.join(outDir, "waitlist-tester.txt"), tester.text);
await writeFile(path.join(outDir, "waitlist-brand.html"), brand.html);
await writeFile(path.join(outDir, "waitlist-brand.txt"), brand.text);

console.log(`Wrote templates to ${outDir}`);