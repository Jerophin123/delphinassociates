import { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ProjectGallery from "@/components/projects/ProjectGallery";
import UpcomingProjects from "@/components/UpcomingProjects";
import CTABanner from "@/components/site/CTABanner";

export const metadata: Metadata = {
  title: "Our Projects",
  description:
    "Explore our portfolio of completed projects by Delphin Associates. View our residential flats, industrial buildings, church buildings, and institutional structures across Chennai and Tamil Nadu. Showcasing excellence in construction since 1999.",
  keywords: [
    "construction projects Chennai",
    "completed construction projects",
    "residential construction projects",
    "industrial building projects",
    "church construction projects",
    "institutional building projects",
    "construction portfolio Chennai",
    "Tamil Nadu construction projects",
    "Delphin Associates projects",
    "construction gallery",
  ],
  openGraph: {
    title: "Our Projects | Delphin Associates",
    description:
      "Explore our portfolio of completed projects including residential flats, industrial buildings, church buildings, and institutional structures across Tamil Nadu.",
    url: "/projects",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Delphin Associates Projects Portfolio" }],
  },
  alternates: { canonical: "/projects" },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHero
        crumb="Projects"
        eyebrow="Portfolio · 1999 - today"
        title="Our work,"
        accent="standing tall."
        description="Churches, apartments, factories, campuses and infrastructure: a register of projects delivered across Chennai and Tamil Nadu."
        image="/upcoming-projects/Proposed-Residential-Madipakkam.jpeg"
      />
      <section className="bg-paper py-20 text-ink sm:py-28">
        <div className="container-site">
          <ProjectGallery />
        </div>
      </section>
      <UpcomingProjects />
      <CTABanner />
    </>
  );
}
