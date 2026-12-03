"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowLeft, ArrowRight, Calendar, Check, MapPin } from "lucide-react";
import SplitHeading from "../site/SplitHeading";
import Reveal, { WipeImage } from "../site/Reveal";
import Eyebrow from "../site/Eyebrow";
import { useHPOE } from "../HPOE";

type Project = {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
  year?: string;
  image?: string;
};

type ProjectDetailExtras = {
  overview: string;
  scopeOfWork: string[];
  highlights: { label: string; value: string }[];
  outcomes: string[];
};

const EASE = [0.16, 1, 0.3, 1] as const;

export default function ProjectDetailContent({
  project,
  detail,
  prev,
  next,
}: {
  project: Project;
  detail?: ProjectDetailExtras;
  prev?: Pick<Project, "id" | "title">;
  next?: Pick<Project, "id" | "title">;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { splashDone: ready } = useHPOE();
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);

  return (
    <>
      {/* Hero */}
      <section ref={heroRef} className="relative flex min-h-[88svh] items-end overflow-hidden bg-ink">
        <motion.div style={{ y }} className="absolute inset-0">
          <motion.div className="absolute inset-0" initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: EASE }}>
            {project.image && (
              <WipeImage className="absolute inset-0">
                <Image
                  src={project.image}
                  alt={`${project.title} - ${project.category} construction project by Delphin Associates in ${project.location}`}
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover"
                />
              </WipeImage>
            )}
          </motion.div>
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/40" aria-hidden />

        <div className="container-site relative z-10 pb-16 pt-40">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: 0.2, ease: EASE }}>
            <Link href="/projects" className="group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.2em] text-paper/70 hover:text-gold-400">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden /> All projects
            </Link>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.3, ease: EASE }}
            className="mt-8 flex flex-wrap items-center gap-4"
          >
            <span className="bg-gold-500 px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink">{project.category}</span>
            <span className="flex items-center gap-2 text-sm text-paper/70">
              <MapPin className="h-4 w-4 text-gold-500" aria-hidden /> {project.location}
            </span>
            {project.year && (
              <span className="flex items-center gap-2 text-sm text-paper/70">
                <Calendar className="h-4 w-4 text-gold-500" aria-hidden /> {project.year}
              </span>
            )}
          </motion.div>
          <SplitHeading
            as="h1"
            play={ready}
            delay={0.4}
            lines={[project.title]}
            className="mt-6 max-w-5xl font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight text-paper sm:text-7xl lg:text-8xl"
          />
        </div>
        <motion.span className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-gold-metal" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.6, delay: 0.4, ease: EASE }} aria-hidden />
      </section>

      {/* Overview + highlights */}
      <section className="bg-paper py-20 text-ink sm:py-28">
        <div className="container-site grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow tone="light">Project overview</Eyebrow>
            <Reveal>
              <p className="mt-8 text-2xl leading-relaxed text-ink/80 sm:text-3xl">{detail?.overview ?? project.description}</p>
            </Reveal>
          </div>
          {detail?.highlights?.length ? (
            <div className="lg:col-span-5">
              <dl className="border-t border-ink/15">
                {detail.highlights.map((h, i) => (
                  <Reveal key={h.label} delay={i * 0.08} className="flex items-baseline justify-between gap-6 border-b border-ink/15 py-6">
                    <dt className="font-display text-sm uppercase tracking-[0.2em] text-ink/55">{h.label}</dt>
                    <dd className="font-display text-3xl font-bold sm:text-4xl">{h.value}</dd>
                  </Reveal>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </section>

      {/* Scope + outcomes */}
      {(detail?.scopeOfWork?.length || detail?.outcomes?.length) && (
        <section className="bg-ink py-20 text-paper sm:py-28">
          <div className="container-site grid gap-16 lg:grid-cols-2">
            {detail?.scopeOfWork?.length ? (
              <div>
                <Eyebrow>Scope of work</Eyebrow>
                <ol className="mt-10 space-y-6">
                  {detail.scopeOfWork.map((s, i) => (
                    <Reveal as="li" key={s} delay={i * 0.06} y={20} className="flex gap-6 border-b border-paper/10 pb-6">
                      <span className="font-display text-lg text-gold-500">0{i + 1}</span>
                      <span className="text-lg leading-relaxed text-paper/80">{s}</span>
                    </Reveal>
                  ))}
                </ol>
              </div>
            ) : null}
            {detail?.outcomes?.length ? (
              <div>
                <Eyebrow>Outcomes</Eyebrow>
                <ul className="mt-10 space-y-6">
                  {detail.outcomes.map((o, i) => (
                    <Reveal as="li" key={o} delay={i * 0.06} y={20} className="flex gap-5">
                      <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center bg-gold-metal text-ink">
                        <Check className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="text-lg leading-relaxed text-paper/80">{o}</span>
                    </Reveal>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {/* Prev / next */}
      <nav className="grid border-t border-paper/10 bg-ink-900 sm:grid-cols-2" aria-label="More projects">
        {prev ? (
          <Link href={`/projects/${prev.id}`} className="group border-b border-paper/10 p-8 transition-colors hover:bg-ink-700 sm:border-b-0 sm:border-r sm:p-12">
            <span className="flex items-center gap-2 font-display text-sm uppercase tracking-[0.2em] text-gold-400">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" aria-hidden /> Previous
            </span>
            <span className="mt-3 block font-display text-2xl font-bold uppercase text-paper sm:text-3xl">{prev.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/projects/${next.id}`} className="group p-8 text-right transition-colors hover:bg-ink-700 sm:p-12">
            <span className="flex items-center justify-end gap-2 font-display text-sm uppercase tracking-[0.2em] text-gold-400">
              Next <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
            <span className="mt-3 block font-display text-2xl font-bold uppercase text-paper sm:text-3xl">{next.title}</span>
          </Link>
        )}
      </nav>
    </>
  );
}
