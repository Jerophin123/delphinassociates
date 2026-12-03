"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { Plus } from "lucide-react";
import Eyebrow from "./site/Eyebrow";
import SplitHeading from "./site/SplitHeading";
import Reveal from "./site/Reveal";
import Button from "./site/Button";
import { faqs } from "@/data/site";

const baseUrl = "https://www.delphinassociates.com";
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntityOfPage: { "@type": "WebPage", "@id": `${baseUrl}/` },
  publisher: { "@type": "LocalBusiness", "@id": `${baseUrl}/` },
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
};

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="relative bg-ink py-24 text-paper sm:py-36">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>Questions</Eyebrow>
            <SplitHeading
              lines={["Good buildings", { text: "start with good questions.", className: "text-gold-metal" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-6xl"
            />
            <Reveal>
              <p className="mt-6 max-w-sm leading-relaxed text-paper/60">Don&apos;t see yours here? Call or message us and we&apos;ll talk it through.</p>
              <div className="mt-8">
                <Button href="/contact">Ask us anything</Button>
              </div>
            </Reveal>
          </div>
        </div>

        <ul className="border-t border-paper/15 lg:col-span-7">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <Reveal as="li" key={f.question} delay={i * 0.05} y={24} className="border-b border-paper/15">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-${i}`}
                  className="group flex w-full items-start gap-6 py-7 text-left"
                >
                  <span className="mt-1 font-display text-sm text-gold-500">0{i + 1}</span>
                  <span className={`flex-1 font-display text-xl font-semibold uppercase tracking-wide transition-colors sm:text-2xl ${isOpen ? "text-gold-300" : "group-hover:text-gold-300"}`}>
                    {f.question}
                  </span>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center border transition-all duration-500 ease-expo ${isOpen ? "rotate-45 border-gold-500 bg-gold-500 text-ink" : "border-paper/25"}`}>
                    <Plus className="h-4 w-4" aria-hidden />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-2xl pb-8 pl-12 leading-relaxed text-paper/65">{f.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
