import { Metadata } from "next";
import Hero from "@/components/Hero";
import Intro from "@/components/home/Intro";
import ScrollBuild from "@/components/home/ScrollBuild";
import Marquee from "@/components/site/Marquee";
import ServicesList from "@/components/home/ServicesList";
import ProjectsShowcase from "@/components/home/ProjectsShowcase";
import UpcomingProjects from "@/components/UpcomingProjects";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import OrganizationStrengths from "@/components/about/OrganizationStrengths";
import ManagementTeam from "@/components/about/ManagementTeam";
import ContactSection from "@/components/home/ContactSection";
import ExploreTiles from "@/components/home/ExploreTiles";
import MapSection from "@/components/contact/MapSection";
import { sectors } from "@/data/site";

export const metadata: Metadata = {
  title: {
    absolute: "Delphin Associates | Civil Engineers & Contractors | Chennai, Tamil Nadu",
  },
  description:
    "Delphin Associates - We Create Comfort. Leading civil construction company in Chennai, Tamil Nadu since 1999. Specializing in residential, industrial, commercial, institutional, and church construction projects. Expert building consultancy and construction services.",
  keywords: [
    "construction company Chennai",
    "civil construction Tamil Nadu",
    "building contractors Chennai",
    "residential construction",
    "industrial construction",
    "commercial construction Chennai",
    "church buildings",
    "institutional buildings",
    "construction services",
    "building consultancy",
  ],
  openGraph: {
    title: "Delphin Associates | Civil Engineers & Contractors | Chennai, Tamil Nadu",
    description:
      "We Create Comfort. Building Trust Through Quality Since 1999. Leading civil construction company in Chennai, Tamil Nadu, specializing in residential, industrial, commercial, institutional, and church projects.",
    url: "/",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Delphin Associates - Civil Engineers & Contractors" }],
  },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <ScrollBuild />
      <Marquee items={sectors} tone="light" />
      <ServicesList />
      <ProjectsShowcase />
      <UpcomingProjects />
      <OrganizationStrengths limit={3} more={{ href: "/about#why-us", label: "View all 6 promises" }} />
      <ManagementTeam withEngineers more={{ href: "/team", label: "Meet the full team" }} />
      <Testimonials />
      <FAQ />
      <ContactSection />
      <MapSection />
      <ExploreTiles />
    </>
  );
}
