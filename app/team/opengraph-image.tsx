import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Delphin Associates Team";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Our Team",
    title: "The Engineers Behind Every Build",
    subtitle: "Experienced management and technical team in Chennai.",
  });
}
