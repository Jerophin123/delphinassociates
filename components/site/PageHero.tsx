"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { WipeImage } from "./Reveal";
import { useRef } from "react";
import { ChevronRight } from "lucide-react";
import SplitHeading from "./SplitHeading";
import { useHPOE } from "../HPOE";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Full-bleed photographic header used by every inner page. */
export default function PageHero({
  eyebrow,
  title,
  accent,
  description,
  image = "/hero_background.jpg",
  crumb,
}: {
  eyebrow: string;
  title: string;
  /** Optional second line rendered in brushed gold */
  accent?: string;
  description?: string;
  image?: string;
  crumb: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const { splashDone: ready } = useHPOE();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const lines = accent ? [title, { text: accent, className: "text-gold-metal" }] : [title];

  return (
    <section ref={ref} data-edge-dim="0.52" className="relative flex min-h-[78svh] items-end overflow-hidden bg-ink grain">
      <motion.div style={{ y }} className="absolute inset-0">
        <motion.div
          className="absolute inset-0"
          initial={{ scale: 1.2 }}
          animate={ready ? { scale: 1 } : undefined}
          transition={{ duration: 2.4, ease: EASE }}
        >
          <WipeImage className="absolute inset-0" play={ready}>
            <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
          </WipeImage>
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/40" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/20 to-transparent" aria-hidden />

      <motion.div style={{ opacity: fade }} className="container-site relative z-10 pb-16 pt-40 sm:pb-24">
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
          className="mb-8 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-paper/60"
        >
          <Link href="/" className="transition-colors hover:text-gold-400">Home</Link>
          <ChevronRight className="h-3.5 w-3.5 text-gold-500" aria-hidden />
          <span className="text-paper">{crumb}</span>
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={ready ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 1, delay: 0.3, ease: EASE }}
          className="eyebrow mb-6 text-gold-400"
        >
          <span className="block h-px w-10 bg-current" aria-hidden />
          {eyebrow}
        </motion.div>

        <SplitHeading
          as="h1"
          play={ready}
          delay={0.35}
          lines={lines}
          className="max-w-5xl font-display text-[13vw] font-bold uppercase leading-[0.9] tracking-tight text-paper sm:text-7xl lg:text-8xl xl:text-[7.5rem]"
        />

        {description && (
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.8, ease: EASE }}
            className="mt-8 max-w-xl text-base leading-relaxed text-paper/70 sm:text-lg"
          >
            {description}
          </motion.p>
        )}
      </motion.div>

      <motion.span
        className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-gold-metal"
        initial={{ scaleX: 0 }}
        animate={ready ? { scaleX: 1 } : undefined}
        transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
        aria-hidden
      />
    </section>
  );
}
