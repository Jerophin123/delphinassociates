import { renderOgImage, ogSize, ogContentType } from "@/lib/og";

export const alt = "Delphin Associates Projects Portfolio";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({
    eyebrow: "Project Portfolio",
    title: "Projects Built Across Tamil Nadu",
    subtitle: "Homes, factories, institutions, churches and infrastructure.",
  });
}
