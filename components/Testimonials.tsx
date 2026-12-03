"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Eyebrow from "./site/Eyebrow";
import { testimonials } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;
const INTERVAL = 8000;

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const t = testimonials[index];

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % testimonials.length), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused]);

  const go = (d: number) => setIndex((i) => (i + d + testimonials.length) % testimonials.length);

  return (
    <section
      id="testimonials"
      className="relative overflow-hidden bg-paper py-24 text-ink sm:py-36"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="pointer-events-none absolute -top-16 right-0 select-none font-display text-[40vw] font-bold leading-none text-ink/[0.04] sm:-top-32" aria-hidden>
        &ldquo;
      </span>
      <div className="container-site relative">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <Eyebrow tone="light">Client words</Eyebrow>
            <div className="mt-10 flex items-center gap-3">
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="flex h-14 w-14 items-center justify-center border border-ink/20 transition-colors hover:border-ink hover:bg-ink hover:text-gold-400">
                <ArrowLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="flex h-14 w-14 items-center justify-center bg-ink text-gold-400 transition-colors hover:bg-gold-500 hover:text-ink">
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-8 flex gap-2">
              {testimonials.map((_, i) => (
                <button key={i} type="button" onClick={() => setIndex(i)} aria-label={`Show testimonial ${i + 1}`} className="relative h-[3px] w-12 overflow-hidden bg-ink/15">
                  {i === index && (
                    <motion.span
                      key={`${index}-${paused}`}
                      className="absolute inset-0 origin-left bg-gold-600"
                      initial={{ scaleX: paused ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: paused ? 0 : INTERVAL / 1000, ease: "linear" }}
                    />
                  )}
                  {i < index && <span className="absolute inset-0 bg-ink/40" />}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[22rem] lg:col-span-9" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.figure key={index} className="m-0">
                <blockquote className="font-display text-3xl font-medium leading-[1.2] tracking-tight sm:text-5xl lg:text-[3.4rem]">
                  {t.quote.split(" ").map((w, i) => (
                    <span key={i} className="inline-block overflow-hidden align-bottom">
                      <motion.span
                        className="inline-block"
                        initial={{ y: "100%", opacity: 0 }}
                        animate={{ y: "0%", opacity: 1 }}
                        exit={{ y: "-100%", opacity: 0 }}
                        transition={{ duration: 0.7, delay: i * 0.012, ease: EASE }}
                      >
                        {w}&nbsp;
                      </motion.span>
                    </span>
                  ))}
                </blockquote>
                <motion.figcaption
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.4, ease: EASE }}
                  className="mt-10 flex items-center gap-4"
                >
                  <span className="block h-px w-12 bg-gold-600" aria-hidden />
                  <span>
                    <span className="block font-display text-xl font-bold uppercase tracking-wide">{t.name}</span>
                    <span className="block text-sm text-ink/55">{t.role}</span>
                  </span>
                </motion.figcaption>
              </motion.figure>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
