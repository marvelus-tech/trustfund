/**
 * Renders marketing/brand/favicon.svg into PNG + ICO exports.
 * Gradient matches .brand-gradient-icon-tile__bg on main (--tf-accent → --tf-accent-dim → dark mix).
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import toIco from "to-ico";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const brandDir = path.join(__dirname, "../public/marketing/brand");
const compactPath = path.join(brandDir, "ntrust-compact-nt-primary.svg");

/** color-mix(in srgb, #1f5f9e 55%, #0d1b2e) */
const GRADIENT_END = "#17406c";

function buildFaviconSvg(compactInner) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="nt-bg" x1="0%" y1="0%" x2="92%" y2="100%">
      <stop offset="0%" stop-color="#2775CA"/>
      <stop offset="52%" stop-color="#1F5F9E"/>
      <stop offset="100%" stop-color="${GRADIENT_END}"/>
    </linearGradient>
    <pattern id="nt-grain" width="9" height="9" patternUnits="userSpaceOnUse">
      <circle cx="4.5" cy="4.5" r="0.55" fill="#ffffff" opacity="0.12"/>
    </pattern>
  </defs>
  <rect width="512" height="512" rx="96" ry="96" fill="url(#nt-bg)"/>
  <rect width="512" height="512" rx="96" ry="96" fill="url(#nt-grain)"/>
  <g transform="translate(58, 132) scale(1.02)">
    <g fill="#ffffff">
${compactInner}
    </g>
  </g>
</svg>`;
}

function extractCompactGlyphs(svgText) {
  const open = '<g fill="#111418" transform="translate(168.415 218.262)">';
  const start = svgText.indexOf(open);
  if (start === -1) throw new Error("compact monogram group not found");
  const end = svgText.indexOf("</g></svg>");
  const inner = svgText.slice(start + open.length, end).trim();
  return `<g transform="translate(168.415 218.262)">${inner}</g>`;
}

async function renderPng(svgBuffer, size, outPath) {
  await sharp(svgBuffer, { density: Math.max(192, size * 4) })
    .resize(size, size)
    .png()
    .toFile(outPath);
}

async function main() {
  const compact = await readFile(compactPath, "utf8");
  const glyphs = extractCompactGlyphs(compact);
  const svg = buildFaviconSvg(glyphs);
  const svgPath = path.join(brandDir, "favicon.svg");
  await writeFile(svgPath, svg, "utf8");

  const svgBuffer = Buffer.from(svg);

  const sizes = [
    [16, "favicon-16.png"],
    [32, "favicon-32.png"],
    [48, "favicon-48.png"],
    [180, "apple-touch-icon.png"],
    [192, "icon-192.png"],
    [512, "icon-512.png"],
  ];

  for (const [size, name] of sizes) {
    await renderPng(svgBuffer, size, path.join(brandDir, name));
  }

  const png16 = await readFile(path.join(brandDir, "favicon-16.png"));
  const png32 = await readFile(path.join(brandDir, "favicon-32.png"));
  const png48 = await readFile(path.join(brandDir, "favicon-48.png"));
  const ico = await toIco([png16, png32, png48]);
  await writeFile(path.join(brandDir, "favicon.ico"), ico);

  const appDir = path.join(__dirname, "../src/app");
  await writeFile(path.join(appDir, "icon.svg"), svg, "utf8");
  await writeFile(path.join(appDir, "favicon.ico"), ico);
  await renderPng(svgBuffer, 180, path.join(appDir, "apple-icon.png"));

  console.log("Wrote favicon.svg, favicon.ico, PNG sizes, and src/app icon files.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});