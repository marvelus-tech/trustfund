/**
 * Headless Chrome: render favicon.ico entries as <img> and decode with icojs.
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { decodeIco } from "icojs";
import { chromium } from "playwright-core";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const icoPath = path.join(root, "public/marketing/brand/favicon.ico");
const outDir = "/opt/cursor/artifacts/vercel";

async function decodeCheck() {
  const buf = await readFileBuffer(icoPath);
  const images = await decodeIco(buf);
  for (const img of images) {
    if (img.type !== "png") throw new Error(`Expected PNG entry, got ${img.type}`);
    const { data, info } = await sharpFromBuffer(img.buffer);
    if (info.width !== img.width || info.height !== img.height) {
      throw new Error(`Size mismatch decoded ${info.width}x${info.height} vs ${img.width}x${img.height}`);
    }
    if (info.channels < 4) throw new Error(`Expected RGBA, got ${info.channels} channels`);
    void data;
  }
  return images.map((i) => `${i.width}x${i.height} png`);
}

async function readFileBuffer(p) {
  const { readFile } = await import("node:fs/promises");
  return (await readFile(p)).buffer;
}

async function sharpFromBuffer(arrayBuffer) {
  const sharp = (await import("sharp")).default;
  const input = Buffer.from(arrayBuffer);
  return { data: await sharp(input).raw().toBuffer(), info: await sharp(input).metadata() };
}

async function chromeScreenshots() {
  await mkdir(outDir, { recursive: true });
  const fileUrl = `file://${icoPath}`;
  const html = `<!DOCTYPE html><html><body style="margin:0;background:#222">
${[16, 32, 48]
  .map(
    (s) =>
      `<div style="display:flex;align-items:center;gap:8px;margin:12px"><span style="color:#fff;font:12px monospace">${s}px</span><img src="${fileUrl}" width="${s}" height="${s}" style="image-rendering:pixelated"></div>`,
  )
  .join("")}
</body></html>`;
  const htmlPath = path.join(outDir, "favicon-ico-verify.html");
  await writeFile(htmlPath, html);

  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? "/usr/local/bin/google-chrome",
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({ viewport: { width: 200, height: 260 } });
  await page.goto(`file://${htmlPath}`);
  const shot = path.join(outDir, "favicon-ico-chrome-verify.png");
  await page.screenshot({ path: shot, fullPage: true });
  await browser.close();
  return shot;
}

const decoded = await decodeCheck();
const shot = await chromeScreenshots();
console.log("decodeIco:", decoded.join(", "));
console.log("chrome screenshot:", shot);