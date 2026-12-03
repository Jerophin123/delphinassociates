"use client";

import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { useRef } from "react";

/**
 * Oversized sector names that slide horizontally as the page scrolls.
 * Two rows travel in opposite directions for depth.
 */
export default function Marquee({ items, tone = "dark" }: { items: string[]; tone?: "dark" | "light" }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 80, damping: 30, mass: 0.4 });
  const x1 = useTransform(smooth, [0, 1], ["0%", "-35%"]);
  const x2 = useTransform(smooth, [0, 1], ["-35%", "0%"]);
  const row = [...items, ...items, ...items];

  const dark = tone === "dark";

  return (
    <div ref={ref} className={`relative overflow-hidden py-10 sm:py-14 ${dark ? "bg-ink" : "bg-paper"}`} aria-hidden>
      <motion.div style={{ x: x1 }} className="flex whitespace-nowrap will-change-transform">
        {row.map((item, i) => (
          <span key={`a-${i}`} className="flex items-center font-display text-[13vw] sm:text-[9vw] font-bold uppercase leading-[0.95] tracking-tight">
            <span className={i % 2 === 0 ? (dark ? "text-paper" : "text-ink") : dark ? "text-stroke-light" : "text-stroke-dark"}>{item}</span>
            <Roof className="mx-[3vw] h-[5vw] w-[5vw] text-gold-500" />
          </span>
        ))}
      </motion.div>
      <motion.div style={{ x: x2 }} className="mt-2 flex whitespace-nowrap will-change-transform">
        {row.map((item, i) => (
          <span key={`b-${i}`} className="flex items-center font-display text-[13vw] sm:text-[9vw] font-bold uppercase leading-[0.95] tracking-tight">
            <span className={i % 2 === 1 ? "text-gold-metal" : dark ? "text-stroke-light" : "text-stroke-dark"}>{item}</span>
            <Roof className="mx-[3vw] h-[5vw] w-[5vw] text-gold-500" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/** The triple-gable roof mark from the logo, used as a separator glyph. */
export function Roof({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden>
      <path d="M2 38 L32 6 L62 38" stroke="currentColor" strokeWidth="5" strokeLinejoin="miter" />
      <path d="M18 38 L32 22 L46 38" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
