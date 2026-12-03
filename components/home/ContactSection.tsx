"use client";

import ContactForm from "../contact/ContactForm";
import ContactInfo from "../contact/ContactInfo";
import Eyebrow from "../site/Eyebrow";
import Reveal from "../site/Reveal";
import Button from "../site/Button";

/** Enquiry form + direct lines, so visitors can get in touch without leaving the home page. */
export default function ContactSection() {
  return (
    <section id="contact" className="relative bg-paper py-24 text-ink sm:py-36">
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <Eyebrow tone="light">Get in touch</Eyebrow>
          <Reveal>
            <Button href="/contact" variant="outline-dark">View contact page</Button>
          </Reveal>
        </div>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
          <div className="lg:col-span-5">
            <ContactInfo />
          </div>
        </div>
      </div>
    </section>
  );
}
