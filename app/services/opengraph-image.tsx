import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Delphin Associates Services";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Our Services",
    title: "Construction & Consultancy, End to End",
    subtitle: "Residential · Industrial · Commercial · Institutional · Church",
  });
}
