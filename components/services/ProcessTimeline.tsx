"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import { process } from "@/data/site";

/** Vertical timeline whose gold spine fills as you scroll through it. */
export default function ProcessTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section id="process" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36 grain">
      <div className="container-site relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <Eyebrow>Our process</Eyebrow>
            <SplitHeading
              lines={["Six stages.", { text: "Zero guesswork.", className: "text-gold-metal" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
            <Reveal>
              <p className="mt-6 max-w-sm leading-relaxed text-paper/60">
                Every Delphin project follows the same disciplined sequence, with transparent milestones from the first survey to the final handover.
              </p>
            </Reveal>
          </div>
        </div>

        <div ref={ref} className="relative lg:col-span-7">
          <span className="absolute bottom-0 left-[27px] top-0 w-px bg-paper/15" aria-hidden />
          <motion.span style={{ scaleY: fill }} className="absolute bottom-0 left-[27px] top-0 w-[2px] origin-top bg-gold-metal" aria-hidden />
          <ol className="space-y-14">
            {process.map((p, i) => (
              <Reveal as="li" key={p.step} delay={0.05} className="relative pl-20">
                <span className="absolute left-0 top-0 flex h-14 w-14 items-center justify-center border border-gold-500/50 bg-ink font-display text-lg font-bold text-gold-400">
                  {p.step}
                </span>
                <h3 className="pt-3 font-display text-3xl font-bold uppercase tracking-wide">{p.title}</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-paper/60">{p.description}</p>
                {i < process.length - 1 && <span className="sr-only">then</span>}
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
