import { mkdir } from "fs/promises";
import path from "path";
import { chromium } from "playwright";

const port = process.env.PREVIEW_PORT ?? "3457";
const base = `http://127.0.0.1:${port}`;
const outDir = "/opt/cursor/artifacts";

const captures = [
  { url: `${base}/dev/study-cards/tester`, file: "study-feed-tester-desktop.png", mobile: "study-feed-tester-mobile.png" },
  { url: `${base}/dev/study-cards/owner`, file: "study-feed-owner-desktop.png", mobile: "study-feed-owner-mobile.png" },
];

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();

for (const cap of captures) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(cap.url, { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outDir, cap.file),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(cap.url, { waitUntil: "networkidle" });
  await page.screenshot({
    path: path.join(outDir, cap.mobile),
    fullPage: true,
  });
  await page.close();
}

await browser.close();
console.log("Saved 4 screenshots to", outDir);