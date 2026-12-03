"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal, { WipeImage } from "../site/Reveal";

const TILES = [
  { href: "/about", title: "About us", text: "Our story since 1999, objectives and the promises we keep on every site.", image: "/projects/church-madhavaram.jpg", span: "lg:col-span-3" },
  { href: "/services", title: "Services", text: "All six disciplines in detail, plus our six-stage build process.", image: "/projects/industrial-mmnagar.jpg", span: "lg:col-span-3" },
  { href: "/projects", title: "Projects", text: "The full register: search and filter every project we've delivered.", image: "/upcoming-projects/Proposed-Residential-Madipakkam.jpeg", span: "lg:col-span-2" },
  { href: "/team", title: "Our team", text: "Leadership and the engineers behind each build.", image: "/hero_background.jpg", span: "lg:col-span-2" },
  { href: "/contact", title: "Contact", text: "Enquiry form, direct lines, hours and map.", image: "/upcoming-projects/Proposed-Commercial-Building-Measurecon-Instruments-Tambaram.jpeg", span: "lg:col-span-2" },
];

/** "Explore more" index: one tile per full page, so every sample on the home page has a deeper route. */
export default function ExploreTiles() {
  return (
    <section id="explore" className="relative bg-ink py-24 text-paper sm:py-32">
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Eyebrow>Explore more</Eyebrow>
            <SplitHeading
              lines={["See the", { text: "full picture.", className: "text-gold-metal" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
          </div>
          <Reveal className="max-w-sm">
            <p className="leading-relaxed text-paper/60">This page is a sample of what we do. Each section below opens the complete details.</p>
          </Reveal>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {TILES.map((t, i) => (
            <Reveal key={t.href} delay={(i % 3) * 0.08} className={t.span}>
              <Link href={t.href} className="group relative flex h-72 flex-col justify-end overflow-hidden bg-ink-700 p-6 sm:h-80 sm:p-8">
                <WipeImage className="absolute inset-0" delay={(i % 3) * 0.1}>
                  <Image src={t.image} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-60 transition-all duration-1000 ease-expo group-hover:scale-110 group-hover:opacity-40" />
                </WipeImage>
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-transparent" aria-hidden />
                <span className="absolute left-6 top-6 font-display text-sm text-gold-400 sm:left-8 sm:top-8">0{i + 1}</span>
                <span className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center border border-paper/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-ink sm:right-8 sm:top-8">
                  <ArrowUpRight className="h-5 w-5" aria-hidden />
                </span>
                <div className="relative">
                  <h3 className="font-display text-4xl font-bold uppercase tracking-tight">{t.title}</h3>
                  <p className="mt-2 max-w-sm text-sm leading-relaxed text-paper/65">{t.text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.2em] text-gold-300">
                    View more
                    <span className="block h-px w-8 bg-gold-500 transition-all duration-500 group-hover:w-14" aria-hidden />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
