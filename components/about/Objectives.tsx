"use client";

import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import { objectives } from "@/data/site";

export default function Objectives() {
  return (
    <section id="objectives" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36 grain">
      <div className="container-site relative">
        <Eyebrow>Our objectives</Eyebrow>
        <SplitHeading
          lines={["What we hold", { text: "ourselves to.", className: "text-gold-metal" }]}
          className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
        />
        <div className="mt-20 grid gap-px bg-paper/10 md:grid-cols-3">
          {objectives.map((o, i) => (
            <Reveal key={o.title} delay={i * 0.12} className="group relative bg-ink p-8 sm:p-10">
              <span className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-gold-metal transition-transform duration-700 ease-expo group-hover:scale-x-100" aria-hidden />
              <span className="text-stroke-gold block font-display text-8xl font-bold leading-none">0{i + 1}</span>
              <h3 className="mt-10 font-display text-2xl font-bold uppercase tracking-wide sm:text-3xl">{o.title}</h3>
              <p className="mt-4 leading-relaxed text-paper/60">{o.description}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
