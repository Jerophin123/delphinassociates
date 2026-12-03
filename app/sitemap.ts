import type { MetadataRoute } from "next";
import projectsData from "@/data/projects.json";

const BASE_URL = "https://www.delphinassociates.com";

/**
 * Date the site content last changed. Bump this whenever pages are updated.
 * Kept fixed (not `new Date()`) on purpose: a lastmod that changes on every
 * request teaches Google to ignore it, while a truthful one prompts recrawls.
 */
const SITE_UPDATED = new Date("2026-12-04T00:00:00+05:30");

type Project = { id: number; title: string; image?: string };

const abs = (path: string) => `${BASE_URL}${encodeURI(path)}`;

/**
 * Dynamic sitemap served at /sitemap.xml — replaces the old hand-maintained
 * public/sitemap.xml. Project detail URLs (with their images) are generated
 * from data/projects.json, so adding a project automatically adds its URL.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const projects = projectsData as Project[];

  const staticPages: MetadataRoute.Sitemap = [
    { path: "/", changeFrequency: "weekly", priority: 1.0 },
    { path: "/projects", changeFrequency: "weekly", priority: 0.9 },
    { path: "/services", changeFrequency: "monthly", priority: 0.9 },
    { path: "/about", changeFrequency: "monthly", priority: 0.8 },
    { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
    { path: "/team", changeFrequency: "monthly", priority: 0.6 },
  ].map(({ path, changeFrequency, priority }) => ({
    url: path === "/" ? `${BASE_URL}/` : `${BASE_URL}${path}`,
    lastModified: SITE_UPDATED,
    changeFrequency: changeFrequency as "weekly" | "monthly",
    priority,
    ...(path === "/projects"
      ? { images: projects.filter((p) => p.image).map((p) => abs(p.image!)) }
      : {}),
  }));

  const projectPages: MetadataRoute.Sitemap = projects.map((project) => ({
    url: `${BASE_URL}/projects/${project.id}`,
    lastModified: SITE_UPDATED,
    changeFrequency: "monthly",
    priority: 0.7,
    ...(project.image ? { images: [abs(project.image)] } : {}),
  }));

  return [...staticPages, ...projectPages];
}
