import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Delphin Associates – Civil Engineers & Contractors, Chennai";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Civil Engineers & Contractors",
    title: "Building Trust Through Quality Since 1999",
    subtitle: "Residential, industrial, commercial, institutional & church projects across Tamil Nadu.",
  });
}
