import { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import CompanyHistory from "@/components/about/CompanyHistory";
import Objectives from "@/components/about/Objectives";
import OrganizationStrengths from "@/components/about/OrganizationStrengths";
import ManagementTeam from "@/components/about/ManagementTeam";
import TechnicalTeam from "@/components/about/TechnicalTeam";
import CTABanner from "@/components/site/CTABanner";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Delphin Associates - established in 1999, providing building consultancy, construction, and project execution services across Tamil Nadu. Over 25 years of experience in civil construction, residential, industrial, commercial, institutional, and church projects in Chennai.",
  keywords: [
    "about Delphin Associates",
    "construction company history",
    "building consultancy Chennai",
    "construction company established 1999",
    "civil construction Tamil Nadu",
    "experienced construction company",
    "Chennai construction experts",
  ],
  openGraph: {
    title: "About Us | Delphin Associates",
    description:
      "Learn about Delphin Associates - established in 1999, providing building consultancy, construction, and project execution services across Tamil Nadu. Over 25 years of experience in civil construction.",
    url: "/about",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Delphin Associates" }],
  },
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumb="About"
        eyebrow="Est. 1999 · Madipakkam, Chennai"
        title="Built on"
        accent="trust."
        description="A civil engineering and contracting firm that has spent 25+ years turning drawings into homes, factories, campuses and churches across Tamil Nadu."
        image="/projects/church-madhavaram.jpg"
      />
      <CompanyHistory />
      <Objectives />
      <OrganizationStrengths />
      <ManagementTeam />
      <TechnicalTeam />
      <CTABanner />
    </>
  );
}
