import { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";
import MapSection from "@/components/contact/MapSection";
import SEOStructuredData from "@/components/SEOStructuredData";
import PageHero from "@/components/site/PageHero";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Delphin Associates. Located at No. 261A, 6th Main road, LIC nagar, Madipakkam, Chennai- 600 091. Call +91 98412 43345 or +91 99403 06399, or send us a message for your construction and consultancy needs.",
  keywords: [
    "contact Delphin Associates",
    "construction company contact Chennai",
    "building consultancy contact",
    "Chennai construction company address",
    "Madipakkam construction company",
    "construction company phone number",
    "construction company email",
  ],
  openGraph: {
    title: "Contact Us | Delphin Associates",
    description:
      "Get in touch with Delphin Associates. Located at No. 261A, 6th Main road, LIC nagar, Madipakkam, Chennai- 600 091. Call us or send us a message for your construction needs.",
    url: "/contact",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Contact Delphin Associates",
      },
    ],
  },
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <>
      <SEOStructuredData type="LocalBusiness" />
      <PageHero
        crumb="Contact"
        eyebrow="Free consultation · Site visits"
        title="Let's build"
        accent="together."
        description="Share your plot, plans or just an idea. We'll visit, advise, and give you a transparent estimate."
        image="/upcoming-projects/Proposed-Commercial-Building-Measurecon-Instruments-Tambaram.jpeg"
      />
      <section className="bg-paper py-20 sm:py-28">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
          <div className="lg:col-span-5">
            <ContactInfo />
          </div>
        </div>
      </section>
      <MapSection />
    </>
  );
}
