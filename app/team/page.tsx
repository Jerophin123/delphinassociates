import { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import ManagementTeam from "@/components/about/ManagementTeam";
import TechnicalTeam from "@/components/about/TechnicalTeam";
import CTABanner from "@/components/site/CTABanner";

export const metadata: Metadata = {
  title: "Our Team",
  description:
    "Meet our experienced management and technical team of engineers at Delphin Associates. Our dedicated professionals are committed to delivering quality construction projects in Chennai, Tamil Nadu. Expert engineers and consultants with years of experience.",
  keywords: [
    "construction team Chennai",
    "building engineers",
    "construction consultants",
    "management team",
    "technical team",
    "construction professionals",
    "experienced engineers",
    "Delphin Associates team",
  ],
  openGraph: {
    title: "Our Team | Delphin Associates",
    description:
      "Meet our experienced management and technical team of engineers dedicated to delivering quality construction projects in Chennai, Tamil Nadu.",
    url: "/team",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Delphin Associates Team" }],
  },
  alternates: { canonical: "/team" },
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        crumb="Team"
        eyebrow="Engineers · Managers · Builders"
        title="The team"
        accent="behind the build."
        description="Experienced leadership and a technical team of civil engineers who plan, supervise and stand behind every project we deliver."
        image="/hero_background.jpg"
      />
      <ManagementTeam />
      <TechnicalTeam />
      <CTABanner title="Work with" accent="our engineers." />
    </>
  );
}
