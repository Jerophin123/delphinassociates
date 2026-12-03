"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { WipeImage } from "./Reveal";
import { useRef } from "react";
import { Phone } from "lucide-react";
import Button from "./Button";
import SplitHeading from "./SplitHeading";
import { company } from "@/data/site";

/** Closing call-to-action: dark photo band with a parallax image and gold CTA. */
export default function CTABanner({
  title = "Have a plot",
  accent = "and a plan?",
  description = "Tell us what you want to build. We'll visit the site, talk it through, and give you a transparent estimate with no hidden costs.",
}: {
  title?: string;
  accent?: string;
  description?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-15%", "15%"]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink py-28 sm:py-40 grain">
      <motion.div style={{ y }} className="absolute -inset-y-[15%] inset-x-0">
        <WipeImage className="absolute inset-0">
          <Image src="/hero_background.jpg" alt="" fill sizes="100vw" className="object-cover opacity-40" />
        </WipeImage>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/30" aria-hidden />

      <div className="container-site relative z-10 grid items-end gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="eyebrow mb-6 text-gold-400">
            <span className="block h-px w-10 bg-current" aria-hidden />
            Start your project
          </div>
          <SplitHeading
            lines={[title, { text: accent, className: "text-gold-metal" }]}
            className="font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight text-paper sm:text-7xl lg:text-8xl"
          />
          <p className="mt-8 max-w-xl text-base leading-relaxed text-paper/70 sm:text-lg">{description}</p>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-4 lg:items-end">
          <Button href="/contact" size="lg">Get a free estimate</Button>
          <Button href={company.phones[0].href} variant="outline-light" size="lg" icon={<Phone className="h-4 w-4" />}>
            {company.phones[0].label}
          </Button>
        </div>
      </div>
    </section>
  );
}
