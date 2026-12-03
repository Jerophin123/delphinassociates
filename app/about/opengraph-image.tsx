import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "About Delphin Associates";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "About Us",
    title: "25+ Years of Building Tamil Nadu",
    subtitle: "Building consultancy, construction and project execution since 1999.",
  });
}
