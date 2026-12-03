"use client";

import { motion } from "framer-motion";

/** Section label: a gold rule that draws in, then the label text. */
export default function Eyebrow({ children, tone = "dark", index, className = "" }: { children: string; tone?: "dark" | "light"; index?: string; className?: string }) {
  return (
    <div className={`eyebrow ${tone === "dark" ? "text-gold-400" : "text-gold-700"} ${className}`}>
      {index && <span className={tone === "dark" ? "text-paper/40" : "text-ink/40"}>{index}</span>}
      <motion.span
        className="block h-px w-10 origin-left bg-current"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        aria-hidden
      />
      <span>{children}</span>
    </div>
  );
}
