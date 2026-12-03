"use client";

import { useEffect, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Play } from "lucide-react";
import Button from "./site/Button";
import Counter from "./site/Counter";
import { stats } from "@/data/site";
import { useHPOE } from "./HPOE";

const EASE = [0.16, 1, 0.3, 1] as const;

// Cloudinary delivery (f_auto picks the lightest codec; c_limit avoids upscaling)
const HERO_VIDEO_SRC =
  "https://res.cloudinary.com/whfwy65k/video/upload/f_auto,q_auto:good,w_1920,c_limit/v1785474185/Untitled_design_2_1_h37trp.mp4";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Hold the entrance until the splash screen has lifted
  const { splashDone: ready } = useHPOE();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  // Browsers only autoplay genuinely muted video; assert it after hydration.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  }, []);

  return (
    <section ref={ref} id="home-hero" data-edge-color="#0A243C" data-edge-bottom="#05090E" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-ink" aria-label="Delphin Associates - We create comfort">
      {/* Footage */}
      <motion.div style={{ scale: videoScale }} className="absolute inset-0">
        <motion.div className="absolute inset-0" initial={{ scale: 1.18 }} animate={ready ? { scale: 1 } : undefined} transition={{ duration: 2.6, ease: EASE }}>
          <video
            ref={videoRef}
            src={HERO_VIDEO_SRC}
            poster="/hero_background.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/60" aria-hidden />
      <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/30 to-transparent" aria-hidden />

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="container-site relative z-10 pb-10 pt-36 sm:pb-12">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={ready ? { opacity: 1, x: 0 } : undefined}
          transition={{ duration: 1, delay: 0.3, ease: EASE }}
          className="eyebrow text-gold-400"
        >
          <span className="block h-px w-10 bg-current" aria-hidden />
          Civil Engineers &amp; Contractors · Chennai · Est. 1999
        </motion.div>

        <h1 className="mt-6 font-display font-bold uppercase leading-[0.86] tracking-[-0.01em]" aria-label="We create comfort.">
          {[
            { text: "We create", cls: "text-paper" },
            { text: "comfort.", cls: "text-gold-metal text-gold-metal-animate" },
          ].map((line, li) => (
            <span key={line.text} className="block overflow-hidden pb-[0.04em]" aria-hidden>
              <motion.span
                className={`block text-[clamp(3.5rem,min(19vw,13svh),13rem)] ${line.cls}`}
                initial={{ y: "105%" }}
                animate={ready ? { y: "0%" } : undefined}
                transition={{ duration: 1.3, delay: 0.4 + li * 0.15, ease: EASE }}
              >
                {line.text}
              </motion.span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.8, ease: EASE }}
            className="max-w-xl"
          >
            <p className="text-base leading-relaxed text-paper/75 sm:text-lg">
              Homes, factories, campuses and churches built across Tamil Nadu for over 25 years, with transparent budgets, on-time handovers and support that continues after the keys change hands.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button href="/contact" size="lg">Start your project</Button>
              <Button href="/projects" variant="outline-light" size="lg" icon={<Play className="h-3.5 w-3.5 fill-current" />}>
                View our work
              </Button>
            </div>
          </motion.div>

          {/* Stats strip */}
          <motion.dl
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 1, ease: EASE }}
            className="grid grid-cols-2 border-t border-paper/15 sm:grid-cols-4 lg:w-[46%] lg:border-t-0"
          >
            {stats.map((s, i) => (
              <div key={s.label} className={`py-5 sm:px-5 ${i > 0 ? "sm:border-l sm:border-paper/15" : ""} ${i % 2 === 1 ? "border-l border-paper/15 pl-5 sm:pl-5" : ""}`}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <Counter value={s.value} suffix={s.suffix} className="block font-display text-4xl font-bold text-paper sm:text-5xl" />
                  <span className="mt-1 block text-[11px] uppercase tracking-[0.2em] text-paper/55">{s.label}</span>
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ delay: 1.4, duration: 1 }}
        className="absolute bottom-0 right-6 z-10 hidden flex-col items-center gap-3 pb-8 lg:flex lg:right-12"
        aria-hidden
      >
        <span className="font-display text-[11px] uppercase tracking-[0.3em] text-paper/50 [writing-mode:vertical-rl]">Scroll</span>
        <span className="relative h-16 w-px overflow-hidden bg-paper/15">
          <span className="animate-scroll-cue absolute inset-x-0 top-0 h-1/2 bg-gold-500" />
        </span>
      </motion.div>
    </section>
  );
}
