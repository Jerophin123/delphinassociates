"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import Eyebrow from "./site/Eyebrow";
import SplitHeading from "./site/SplitHeading";
import Reveal, { ImageReveal } from "./site/Reveal";
import Button from "./site/Button";
import { upcomingProjects } from "@/data/site";

/** On-site now and on the drawing board. */
export default function UpcomingProjects({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <section id="upcoming-projects" className={`relative overflow-hidden py-24 sm:py-36 ${dark ? "bg-ink text-paper" : "bg-paper text-ink"}`}>
      <div className="container-site">
        <div className="mb-14 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <Eyebrow tone={dark ? "dark" : "light"}>On site &amp; on the boards</Eyebrow>
            <SplitHeading
              lines={["What we're", { text: "building next.", className: dark ? "text-gold-metal" : "text-gold-600" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
          </div>
          <Reveal className="flex flex-wrap gap-3">
            <Button href="/projects" variant={dark ? "outline-light" : "outline-dark"}>View more projects</Button>
          </Reveal>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {upcomingProjects.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.12} as="article" className="group">
              <ImageReveal className="aspect-[4/5]" delay={i * 0.12}>
                <Image src={p.image} alt={`${p.title}, ${p.location}`} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-1000 ease-expo group-hover:scale-105" />
              </ImageReveal>
              <div className={`mt-6 flex items-center gap-3 font-display text-xs font-semibold uppercase tracking-[0.22em] ${dark ? "text-paper/60" : "text-ink/60"}`}>
                <span className={`flex items-center gap-2 px-3 py-1 ${p.status === "Ongoing" ? "bg-gold-500 text-ink" : dark ? "border border-paper/25" : "border border-ink/25"}`}>
                  {p.status === "Ongoing" && (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ink/60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-ink" />
                    </span>
                  )}
                  {p.status}
                </span>
                {p.category}
              </div>
              <h3 className="mt-4 font-display text-3xl font-bold uppercase tracking-tight">{p.title}</h3>
              <p className={`mt-2 flex items-center gap-2 text-sm ${dark ? "text-paper/60" : "text-ink/60"}`}>
                <MapPin className="h-4 w-4 text-gold-500" aria-hidden /> {p.location}
              </p>
              <p className={`mt-3 text-sm leading-relaxed ${dark ? "text-paper/50" : "text-ink/55"}`}>{p.detail}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
