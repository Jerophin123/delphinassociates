"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import Button from "../site/Button";
import { services } from "@/data/site";

/** Numbered service rows; a project photo trails the cursor on hover (desktop). */
const SAMPLE = 3;

export default function ServicesList() {
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 160, damping: 20, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 160, damping: 20, mass: 0.5 });

  return (
    <section
      id="services"
      className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set(e.clientX - r.left);
        y.set(e.clientY - r.top);
      }}
    >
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

        <ul className="border-t border-paper/15" onMouseLeave={() => setActive(null)}>
          {services.slice(0, SAMPLE).map((s, i) => (
            <Reveal as="li" key={s.slug} delay={i * 0.05} y={30} className="border-b border-paper/15">
              <Link
                href={`/services#${s.slug}`}
                onMouseEnter={() => setActive(i)}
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

      {/* Cursor-following preview */}
      <motion.div
        style={{ x: sx, y: sy }}
        className="pointer-events-none absolute left-0 top-0 z-20 hidden lg:block"
        aria-hidden
      >
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.6, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="relative -ml-36 -mt-56 h-64 w-72 overflow-hidden shadow-2xl ring-1 ring-gold-500/40"
            >
              {services.map((s, i) => (
                <motion.div
                  key={s.slug}
                  className="absolute inset-0"
                  animate={{ opacity: active === i ? 1 : 0, scale: active === i ? 1 : 1.15 }}
                  transition={{ duration: 0.5 }}
                >
                  <Image src={s.image} alt="" fill sizes="288px" className="object-cover" />
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
