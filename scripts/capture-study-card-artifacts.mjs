import { mkdir } from "fs/promises";
import path from "path";
import { chromium } from "playwright";

const base = process.env.PREVIEW_URL ?? "http://127.0.0.1:3456/dev/study-cards";
const outDir = "/opt/cursor/artifacts";

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base, { waitUntil: "networkidle" });
await page.screenshot({
  path: path.join(outDir, "study-cards-tester-desktop.png"),
  fullPage: true,
});
const ownerHeading = page.getByRole("heading", { name: "Owner dashboard preview" });
await ownerHeading.scrollIntoViewIfNeeded();
await page.screenshot({
  path: path.join(outDir, "study-cards-org-desktop.png"),
  fullPage: false,
});

await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base, { waitUntil: "networkidle" });
await page.screenshot({
  path: path.join(outDir, "study-cards-tester-mobile.png"),
  fullPage: true,
});
await ownerHeading.scrollIntoViewIfNeeded();
await page.screenshot({
  path: path.join(outDir, "study-cards-org-mobile.png"),
  fullPage: false,
});

await browser.close();
console.log("Saved screenshots to", outDir);