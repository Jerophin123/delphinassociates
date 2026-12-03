import { Metadata } from "next";
import { notFound } from "next/navigation";
import projectsData from "@/data/projects.json";
import projectDetails from "@/data/projectDetails";
import ProjectDetailContent from "@/components/projects/ProjectDetailContent";
import CTABanner from "@/components/site/CTABanner";

type Project = {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
  year?: string;
  image?: string;
};

const projects = projectsData as Project[];

type ParamsInput = { id: string } | Promise<{ id: string }>;

type ProjectPageParams = {
  params: ParamsInput;
};

export function generateStaticParams() {
  return projects.map((project) => ({
    id: project.id.toString(),
  }));
}

export async function generateMetadata({
  params,
}: ProjectPageParams): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const projectId = Number(resolvedParams.id);
  const project = projects.find((item) => item.id === projectId);
  const detail = projectDetails[projectId];

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: `${project.title} | Projects | Delphin Associates`,
    description: detail?.overview
      ? `${project.title} – ${detail.overview}`
      : `${project.title} – ${project.category} project located in ${project.location}. ${project.description}`,
    openGraph: {
      title: `${project.title} | Projects | Delphin Associates`,
      description: detail?.overview ?? project.description,
      url: `/projects/${project.id}`,
      images: project.image
        ? [
            {
              url: project.image,
              width: 1200,
              height: 630,
              alt: `${project.title} project image`,
            },
          ]
        : undefined,
    },
    alternates: {
      canonical: `/projects/${project.id}`,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: ProjectPageParams) {
  const resolvedParams = await Promise.resolve(params);
  const projectId = Number(resolvedParams.id);
  const project = projects.find((item) => item.id === projectId);
  const detail = projectDetails[projectId];

  if (!project) {
    notFound();
  }

  const index = projects.findIndex((p) => p.id === project.id);
  const prev = index > 0 ? projects[index - 1] : projects[projects.length - 1];
  const next = projects[(index + 1) % projects.length];

  const baseUrl = "https://www.delphinassociates.com";
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${baseUrl}/` },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${baseUrl}/projects` },
      { "@type": "ListItem", position: 3, name: project.title, item: `${baseUrl}/projects/${project.id}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProjectDetailContent
        project={project}
        detail={detail}
        prev={{ id: prev.id, title: prev.title }}
        next={{ id: next.id, title: next.title }}
      />
      <CTABanner title="Planning something" accent="similar?" />
    </>
  );
}
