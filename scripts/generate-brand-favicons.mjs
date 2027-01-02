/**
 * Study-note “Wallet connect blue” favicons per design.html.
 * Large PNGs rasterized from design-large-512.png; small PNGs/ICO from design-small-512.png;
 * favicon.svg is a vector small variant (base + single orb + white nT).
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { encodeIco } from "icojs";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const brandDir = path.join(__dirname, "../public/marketing/brand");
const assetDir = path.join(__dirname, "brand-assets");
const compactPath = path.join(brandDir, "ntrust-compact-nt-primary.svg");

const SIZE = 512;
/** design.html: border-radius 112px on 512px tile (~22%) */
const RX = 112;

const BASE_GRADIENT_STOPS = `
      <stop offset="0%" stop-color="#10377F"/>
      <stop offset="30%" stop-color="#1B59BC"/>
      <stop offset="65%" stop-color="#236DC8"/>
      <stop offset="100%" stop-color="#163E94"/>`;

function extractCompactGlyphs(svgText) {
  const open = '<g fill="#111418" transform="translate(168.415 218.262)">';
  const start = svgText.indexOf(open);
  if (start === -1) throw new Error("compact monogram group not found");
  const end = svgText.indexOf("</g></svg>");
  const inner = svgText.slice(start + open.length, end).trim();
  return `<g transform="translate(168.415 218.262)">${inner}</g>`;
}

/**
 * design.html img: width 78%; left 50%; top 50%; transform translate(-50%, -48%)
 */
function monogramTransform() {
  const markW = SIZE * 0.78;
  const scale = markW / 387.95;
  const x = SIZE * 0.5 - markW * 0.5;
  const markH = 257.59 * scale;
  const y = SIZE * 0.5 - markH * 0.48;
  return `translate(${x.toFixed(2)}, ${y.toFixed(2)}) scale(${scale.toFixed(4)})`;
}

/** Small favicon.svg: base + single #5CB2F8 orb + white nT (no grain/vignette). */
function buildSmallFaviconSvg(glyphs) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
  <defs>
    <linearGradient id="nt-base" x1="0" y1="0" x2="${SIZE}" y2="${SIZE}" gradientUnits="userSpaceOnUse">
${BASE_GRADIENT_STOPS}
    </linearGradient>
    <radialGradient id="nt-orb-blue" cx="0.28" cy="0.26" rx="0.30" ry="0.275" fx="0.28" fy="0.26" gradientUnits="objectBoundingBox">
      <stop offset="0%" stop-color="#5CB2F8" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#5CB2F8" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="nt-round">
      <rect width="${SIZE}" height="${SIZE}" rx="${RX}" ry="${RX}"/>
    </clipPath>
    <filter id="nt-mark-shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#000000" flood-opacity="0.25"/>
    </filter>
  </defs>
  <g clip-path="url(#nt-round)">
    <rect width="${SIZE}" height="${SIZE}" fill="url(#nt-base)"/>
    <rect width="${SIZE}" height="${SIZE}" fill="url(#nt-orb-blue)"/>
    <g transform="${monogramTransform()}" fill="#ffffff" filter="url(#nt-mark-shadow)">
${glyphs}
    </g>
  </g>
</svg>`;
}

async function resizeFromSource(sourcePath, size, outPath) {
  await sharp(sourcePath).resize(size, size, { fit: "fill" }).ensureAlpha().png().toFile(outPath);
}

/** ICO directory entry type 40 = PNG payload (32-bit RGBA, preserves rounded corners). */
function assertIcoUsesPngPayload(icoBuffer) {
  const count = icoBuffer.readUInt16LE(4);
  for (let i = 0; i < count; i++) {
    const offset = 6 + i * 16;
    const imageOffset = icoBuffer.readUInt32LE(offset + 12);
    const sig = icoBuffer.subarray(imageOffset, imageOffset + 8).toString("hex");
    if (!sig.startsWith("89504e47")) {
      throw new Error(`ICO entry ${i} is not PNG-compressed (sig ${sig})`);
    }
  }
}

async function main() {
  const largeSrc = path.join(assetDir, "design-large-512.png");
  const smallSrc = path.join(assetDir, "design-small-512.png");
  const compact = await readFile(compactPath, "utf8");
  const glyphs = extractCompactGlyphs(compact);

  const smallSvg = buildSmallFaviconSvg(glyphs);
  const svgPath = path.join(brandDir, "favicon.svg");
  await writeFile(svgPath, smallSvg, "utf8");

  const largeOutputs = [
    [512, "icon-512.png"],
    [192, "icon-192.png"],
    [180, "apple-touch-icon.png"],
  ];
  for (const [size, name] of largeOutputs) {
    await resizeFromSource(largeSrc, size, path.join(brandDir, name));
  }

  const smallOutputs = [
    [48, "favicon-48.png"],
    [32, "favicon-32.png"],
    [16, "favicon-16.png"],
  ];
  for (const [size, name] of smallOutputs) {
    await resizeFromSource(smallSrc, size, path.join(brandDir, name));
  }

  const pngPaths = [16, 32, 48].map((n) => path.join(brandDir, `favicon-${n}.png`));
  const pngBuffers = await Promise.all(pngPaths.map((p) => readFile(p)));
  const icoArrayBuffer = await encodeIco(
    pngBuffers.map((buffer) => ({ buffer, usePngIcon: true })),
  );
  const ico = Buffer.from(icoArrayBuffer);
  assertIcoUsesPngPayload(ico);
  await writeFile(path.join(brandDir, "favicon.ico"), ico);

  const appDir = path.join(__dirname, "../src/app");
  await writeFile(path.join(appDir, "icon.svg"), smallSvg, "utf8");
  await writeFile(path.join(appDir, "favicon.ico"), ico);
  await resizeFromSource(largeSrc, 180, path.join(appDir, "apple-icon.png"));

  console.log("Study-note favicons written (large from design-large, small/ico from design-small, SVG vector small).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});