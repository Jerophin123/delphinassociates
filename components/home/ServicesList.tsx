"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import Button from "../site/Button";
import { services } from "@/data/site";

/** Numbered service rows with a gold fill on hover. */
const SAMPLE = 3;

export default function ServicesList() {
  return (
    <section id="services" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36">
      <div className="container-site">
        <div className="mb-16 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <Eyebrow>What we build</Eyebrow>
            <SplitHeading
              lines={["Six disciplines.", { text: "One accountable team.", className: "text-gold-metal" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
          </div>
          <Reveal className="max-w-sm">
            <p className="leading-relaxed text-paper/60">
              From a single family home to a factory floor, the same engineers plan, build and stand behind the work.
            </p>
          </Reveal>
        </div>

        <ul className="border-t border-paper/15">
          {services.slice(0, SAMPLE).map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 0.05} y={30} className="border-b border-paper/15">
              <Link
                href={`/services#${s.slug}`}
                className="group relative grid grid-cols-12 items-center gap-4 py-7 sm:py-9"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-gold-metal transition-transform duration-500 ease-expo group-hover:scale-y-100" aria-hidden />
                <span className="relative col-span-2 font-display text-lg font-semibold text-gold-500 transition-colors duration-500 group-hover:text-ink sm:col-span-1 sm:pl-4">
                  0{i + 1}
                </span>
                <span className="relative col-span-10 font-display text-3xl font-bold uppercase tracking-tight transition-all duration-500 ease-expo group-hover:translate-x-3 group-hover:text-ink sm:col-span-6 sm:text-5xl">
                  {s.title}
                </span>
                <span className="relative col-span-10 col-start-3 text-sm leading-relaxed text-paper/55 transition-colors duration-500 group-hover:text-ink/80 sm:col-span-4 sm:col-start-auto">
                  {s.short}
                </span>
                <span className="relative col-span-1 hidden justify-end pr-4 sm:flex">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-paper/25 transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-gold-400">
                    <ArrowUpRight className="h-5 w-5" aria-hidden />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-14">
          <Button href="/services" variant="outline-light">{`View all ${services.length} services`}</Button>
        </Reveal>
      </div>

    </section>
  );
}
