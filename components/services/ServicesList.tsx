"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Check } from "lucide-react";
import Reveal from "../site/Reveal";
import Button from "../site/Button";
import { services } from "@/data/site";

function ServiceRow({ s, i }: { s: (typeof services)[number]; i: number }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const clip = useTransform(scrollYProgress, [0, 0.35], ["inset(18% 18% 18% 18%)", "inset(0% 0% 0% 0%)"]);
  const flip = i % 2 === 1;

  return (
    <article ref={ref} id={s.slug} className="scroll-mt-28 border-t border-ink/15 py-16 sm:py-24">
      <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <motion.div style={{ clipPath: clip }} className={`relative aspect-[4/3] overflow-hidden lg:col-span-6 ${flip ? "lg:order-2" : ""}`}>
          <motion.div style={{ y }} className="absolute -inset-y-[12%] inset-x-0">
            <Image src={s.image} alt={`${s.title} by Delphin Associates`} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </motion.div>
          <span className="absolute left-0 top-0 bg-ink px-5 py-3 font-display text-2xl font-bold text-gold-400">0{i + 1}</span>
        </motion.div>

        <div className="lg:col-span-6">
          <Reveal>
            <span className="font-display text-sm uppercase tracking-[0.25em] text-gold-700">Service 0{i + 1} / 0{services.length}</span>
            <h2 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.95] tracking-tight sm:text-6xl">{s.title}</h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/65">{s.description}</p>
          </Reveal>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {s.features.map((f, k) => (
              <Reveal as="li" key={f} delay={0.1 + k * 0.06} y={16} className="flex items-center gap-3 border-b border-ink/10 pb-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center bg-gold-500 text-ink">
                  <Check className="h-3.5 w-3.5" aria-hidden />
                </span>
                <span className="font-display text-base font-semibold uppercase tracking-wide">{f}</span>
              </Reveal>
            ))}
          </ul>
          <Reveal className="mt-10">
            <Button href="/contact" variant="dark">Discuss your project</Button>
          </Reveal>
        </div>
      </div>
    </article>
  );
}

export default function ServicesList() {
  return (
    <section className="bg-paper py-12 text-ink sm:py-20">
      <div className="container-site">
        {services.map((s, i) => (
          <ServiceRow key={s.slug} s={s} i={i} />
        ))}
      </div>
    </section>
  );
}
