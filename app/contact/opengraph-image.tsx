import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Contact Delphin Associates";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Contact Us",
    title: "Let's Build Something Together",
    subtitle: "Madipakkam, Chennai – call or message us for your project.",
  });
}
