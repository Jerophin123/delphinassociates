import { renderOgImage, ogSize, ogContentType } from "@/lib/og";
import projectsData from "@/data/projects.json";

type Project = { id: number; title: string; category: string; location: string; year?: string; image?: string };
const projects = projectsData as Project[];

export const alt = "Delphin Associates project";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return projects.map((p) => ({ id: p.id.toString() }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = projects.find((p) => p.id === Number(id));

  if (!project) {
    return renderOgImage({ eyebrow: "Project Portfolio", title: "Projects Built Across Tamil Nadu" });
  }

  return renderOgImage({
    eyebrow: `${project.category} Project${project.year ? ` · ${project.year}` : ""}`,
    // Keep the separator dash glued to the first half so it never starts a line
    title: project.title.replace(/\s+-\s+/g, " – "),
    subtitle: project.location,
    photo: project.image,
  });
}
