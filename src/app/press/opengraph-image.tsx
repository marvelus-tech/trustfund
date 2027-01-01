import { ogContentType, ogSize, renderOgImage } from "@/lib/og-frame";

export const alt = "nTrust press kit";
export const size = ogSize;
export const contentType = ogContentType;

export default async function PressOpenGraphImage() {
  return renderOgImage({
    kicker: "Press kit",
    headline: "Boilerplate, colors, and social cards.",
    sub: "Light theme. No invented partner logos.",
  });
}
