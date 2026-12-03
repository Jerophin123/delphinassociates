import { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ServicesList from "@/components/services/ServicesList";
import ProcessTimeline from "@/components/services/ProcessTimeline";
import OrganizationStrengths from "@/components/about/OrganizationStrengths";
import CTABanner from "@/components/site/CTABanner";

export const metadata: Metadata = {
  title: "Our Services",
  description:
    "Comprehensive construction and consultancy services by Delphin Associates. We specialize in residential construction, industrial buildings, commercial projects, institutional structures, and church buildings. Expert building consultancy and project execution services in Chennai, Tamil Nadu.",
  keywords: [
    "construction services Chennai",
    "building consultancy services",
    "residential construction services",
    "industrial construction",
    "commercial construction Chennai",
    "institutional building construction",
    "church construction services",
    "project execution services",
    "construction consultancy Tamil Nadu",
    "civil construction services",
  ],
  openGraph: {
    title: "Our Services | Delphin Associates",
    description:
      "Comprehensive construction and consultancy services including residential, industrial, commercial, institutional, and church projects. Expert services in Chennai, Tamil Nadu.",
    url: "/services",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Delphin Associates Services" }],
  },
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        crumb="Services"
        eyebrow="Design · Build · Consult"
        title="Everything"
        accent="we build."
        description="Residential, industrial, institutional and church construction, plus consultancy and full turnkey delivery under one accountable team."
        image="/projects/infrastructure-drainage.jpg"
      />
      <ServicesList />
      <ProcessTimeline />
      <OrganizationStrengths />
      <CTABanner />
    </>
  );
}
