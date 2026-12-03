"use client";

import Image from "next/image";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal, { ImageReveal } from "../site/Reveal";
import Counter from "../site/Counter";
import { sectors, stats } from "@/data/site";

export default function CompanyHistory() {
  return (
    <section id="our-story" className="relative overflow-hidden bg-paper py-24 text-ink sm:py-36">
      <div className="container-site grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Eyebrow tone="light">Our story</Eyebrow>
          <SplitHeading
            lines={["Twenty-five years", "of foundations", { text: "laid right.", className: "text-gold-600" }]}
            className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
          />
          <Reveal className="mt-10 space-y-5 text-lg leading-relaxed text-ink/70">
            <p>
              Delphin Associates was established in 1999 by Mr. Delphin P. Stanley with a vision to become a leader in the construction industry. Starting with a team of young, dedicated engineers across Tamil Nadu, the organisation has grown into a trusted name in civil construction and building consultancy.
            </p>
            <p>
              Over the past 25+ years we have completed projects across the residential, industrial, commercial, institutional and church sectors. Our commitment to transparency, timely completion and post-completion support has earned the trust of clients across the state.
            </p>
            <p>
              Today we continue to lead with quality and integrity, holding on to our founding principles while embracing modern construction technology and sustainable building practice.
            </p>
          </Reveal>
          <Reveal className="mt-10 flex flex-wrap gap-2">
            {sectors.slice(0, 5).map((s) => (
              <span key={s} className="border border-ink/15 px-4 py-2 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">{s}</span>
            ))}
          </Reveal>
        </div>

        <div className="relative lg:col-span-6">
          <ImageReveal className="aspect-[4/5]">
            <Image src="/projects/church-madhavaram.jpg" alt="CSI Arul Church at Madhavaram by Delphin Associates" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </ImageReveal>
          <Reveal y={60} className="absolute -bottom-10 -left-4 bg-ink p-8 sm:-left-10 sm:p-10">
            <span className="text-gold-metal block font-display text-7xl font-bold leading-none sm:text-8xl">1999</span>
            <span className="mt-3 block font-display text-sm uppercase tracking-[0.25em] text-paper/70">Founded in Chennai</span>
          </Reveal>
        </div>
      </div>

      <div className="container-site mt-28 grid grid-cols-2 border-t border-ink/15 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className={`py-10 ${i > 0 ? "lg:border-l lg:border-ink/15 lg:pl-10" : ""} ${i % 2 === 1 ? "border-l border-ink/15 pl-6 lg:pl-10" : ""}`}>
            <Counter value={s.value} suffix={s.suffix} className="block font-display text-6xl font-bold text-ink sm:text-7xl" />
            <span className="mt-2 block font-display text-xs uppercase tracking-[0.25em] text-ink/55">{s.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
