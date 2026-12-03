"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import projectsData from "@/data/projects.json";
import Button from "../site/Button";
import { WipeImage } from "../site/Reveal";

type Project = { id: number; title: string; category: string; location: string; year?: string; image?: string };
const FEATURED = [1, 5, 10, 14, 8, 12, 18, 15];
const projects = FEATURED.map((id) => (projectsData as Project[]).find((p) => p.id === id)).filter(Boolean) as Project[];

/** Pinned horizontal gallery: vertical scroll drives the track sideways. */
export default function ProjectsShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });
  const x = useTransform(smooth, [0, 1], [0, -distance]);
  const bar = useTransform(smooth, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="featured-projects"
      className="relative bg-paper text-ink"
      style={{ height: `calc(100lvh + ${distance}px)` }}
    >
      <div className="edge-free sticky top-0 h-[100lvh] overflow-hidden">
        <div className="edge-free-inner flex flex-col justify-center">
        <motion.div ref={trackRef} style={{ x }} className="flex w-max items-center gap-6 pl-5 pr-[10vw] sm:gap-10 sm:pl-8 lg:pl-12">
          {/* Intro panel */}
          <div className="flex w-[80vw] shrink-0 flex-col justify-center sm:w-[44vw] lg:w-[34vw]">
            <div className="eyebrow text-gold-700">
              <span className="block h-px w-10 bg-current" aria-hidden />
              Selected work
            </div>
            <h2 className="mt-6 font-display text-6xl font-bold uppercase leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
              Built
              <br />
              <span className="text-gold-600">to last.</span>
            </h2>
            <p className="mt-6 max-w-sm leading-relaxed text-ink/60">
              Churches, apartments, factories and campuses: a few of the 100+ projects we&apos;ve delivered across Chennai and Tamil Nadu.
            </p>
            <div className="mt-8">
              <Button href="/projects" variant="dark">View more projects</Button>
            </div>
          </div>

          {projects.map((p, i) => (
            <Link
              key={p.id}
              href={`/projects/${p.id}`}
              className={`group relative block shrink-0 overflow-hidden bg-ink ${
                i % 2 === 0 ? "h-[62svh] w-[78vw] sm:w-[48vw] lg:w-[36vw]" : "h-[52svh] w-[70vw] sm:w-[40vw] lg:w-[28vw]"
              }`}
            >
              <WipeImage className="absolute inset-0" from="left">
                <Image
                  src={p.image!}
                  alt={`${p.title}, ${p.location}`}
                  fill
                  sizes="(min-width:1024px) 36vw, 80vw"
                  className="object-cover transition-transform duration-1000 ease-expo group-hover:scale-110"
                />
              </WipeImage>
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
              <div className="absolute left-5 top-5 flex items-center gap-3 sm:left-6 sm:top-6">
                <span className="bg-gold-500 px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink">{p.category}</span>
                {p.year && <span className="font-display text-sm tracking-[0.2em] text-paper/80">{p.year}</span>}
              </div>
              <span className="absolute right-5 top-5 flex h-12 w-12 translate-x-4 items-center justify-center bg-paper text-ink opacity-0 transition-all duration-500 ease-expo group-hover:translate-x-0 group-hover:opacity-100 sm:right-6 sm:top-6">
                <ArrowUpRight className="h-5 w-5" aria-hidden />
              </span>
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                <span className="font-display text-sm text-gold-400">{String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
                <h3 className="mt-2 font-display text-2xl font-bold uppercase leading-tight tracking-tight text-paper sm:text-3xl">{p.title}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-paper/65">
                  <MapPin className="h-4 w-4 text-gold-500" aria-hidden /> {p.location}
                </p>
              </div>
            </Link>
          ))}

          {/* Closing card: route to the full register */}
          <Link
            href="/projects"
            className="group relative flex h-[52svh] w-[70vw] shrink-0 flex-col justify-between overflow-hidden bg-ink p-7 text-paper sm:w-[40vw] lg:w-[26vw]"
          >
            <span className="absolute inset-0 origin-bottom scale-y-0 bg-gold-metal transition-transform duration-700 ease-expo group-hover:scale-y-100" aria-hidden />
            <span className="relative font-display text-sm uppercase tracking-[0.25em] text-gold-400 transition-colors duration-500 group-hover:text-ink">
              {(projectsData as Project[]).length} projects in the register
            </span>
            <span className="relative">
              <span className="block font-display text-5xl font-bold uppercase leading-[0.9] tracking-tight transition-colors duration-500 group-hover:text-ink sm:text-6xl">
                View all
                <br />
                projects
              </span>
              <span className="mt-6 flex h-14 w-14 items-center justify-center border border-paper/30 transition-all duration-500 group-hover:rotate-45 group-hover:border-ink group-hover:bg-ink group-hover:text-gold-300">
                <ArrowUpRight className="h-6 w-6" aria-hidden />
              </span>
            </span>
          </Link>
        </motion.div>

        {/* Progress */}
        <div className="container-site absolute inset-x-0 bottom-[calc(2rem+env(safe-area-inset-bottom))]">
          <div className="h-[2px] w-full bg-ink/10">
            <motion.div style={{ scaleX: bar }} className="h-full origin-left bg-gold-600" />
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
