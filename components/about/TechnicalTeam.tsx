"use client";

import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import { initials } from "./ManagementTeam";
import { technical } from "@/data/site";

export default function TechnicalTeam() {
  return (
    <section id="technical-team" className="relative overflow-hidden bg-paper py-24 text-ink sm:py-36">
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow tone="light">Technical team</Eyebrow>
            <SplitHeading
              lines={["Engineers on", { text: "every site.", className: "text-gold-600" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
          </div>
          <Reveal className="lg:col-span-5">
            <p className="leading-relaxed text-ink/60">Precision planning, quality control and technically sound execution across every sector we build in.</p>
          </Reveal>
        </div>

        <ul className="mt-16 border-t border-ink/15">
          {technical.map((m, i) => (
            <Reveal as="li" key={m.name} delay={i * 0.06} y={24} className="group relative border-b border-ink/15">
              <span className="absolute inset-0 origin-left scale-x-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-x-100" aria-hidden />
              <div className="relative grid grid-cols-12 items-center gap-4 py-6 sm:py-8">
                <span className="col-span-3 flex h-16 w-16 items-center justify-center border border-ink/15 font-display text-2xl font-bold text-gold-700 transition-colors duration-500 group-hover:border-gold-500 group-hover:text-gold-400 sm:col-span-1 sm:h-20 sm:w-20">
                  {initials(m.name)}
                </span>
                <div className="col-span-9 sm:col-span-5 sm:pl-6">
                  <h3 className="font-display text-2xl font-bold uppercase tracking-wide transition-colors duration-500 group-hover:text-paper sm:text-3xl">{m.name}</h3>
                  <span className="text-sm text-ink/55 transition-colors duration-500 group-hover:text-gold-300">{m.role}</span>
                </div>
                <span className="col-span-12 font-display text-sm uppercase tracking-[0.2em] text-ink/60 transition-colors duration-500 group-hover:text-paper/70 sm:col-span-2">{m.qualifications}</span>
                <p className="col-span-12 text-sm leading-relaxed text-ink/60 transition-colors duration-500 group-hover:text-paper/60 sm:col-span-4">{m.bio}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
