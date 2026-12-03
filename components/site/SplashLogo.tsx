"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Splash entrance for the DEL badge: a gold halo blooms, the badge settles in
 * from slightly large and soft-focus, a light sweep crosses the gold, then the
 * full company name rises beneath it.
 */
export default function SplashLogo() {
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-[min(58vw,15rem)] w-[min(58vw,15rem)] md:h-72 md:w-72">
        {/* halo */}
        <motion.div
          className="absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(247,205,76,0.28)_0%,rgba(231,174,48,0.10)_40%,transparent_70%)]"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          aria-hidden
        />
        <motion.div
          className="relative h-full w-full overflow-hidden rounded-full"
          initial={{ opacity: 0, scale: 1.15, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.1, ease: EASE }}
        >
          <Image src="/logo-del.png" alt="Delphin Associates" fill priority sizes="(min-width:768px) 288px, 58vw" className="object-contain" />
          {/* light sweep across the gold */}
          <motion.span
            className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[rgba(255,248,214,0.55)] to-transparent mix-blend-overlay"
            initial={{ left: "-40%" }}
            animate={{ left: "120%" }}
            transition={{ duration: 1.1, delay: 1.0, ease: [0.45, 0, 0.55, 1] }}
            aria-hidden
          />
        </motion.div>
      </div>

      <div className="mt-8 flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55, ease: EASE }}
          className="pl-[0.25em] font-logo text-2xl font-bold uppercase tracking-[0.25em] text-paper md:text-3xl"
        >
          Delphin
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.75, ease: EASE }}
          className="mt-2 pl-[0.45em] font-display text-xs font-semibold uppercase tracking-[0.45em] text-gold-400 md:text-sm"
        >
          Associates
        </motion.p>
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 1, delay: 0.95, ease: EASE }}
          className="mt-4 block h-px w-24 bg-gold-metal"
          aria-hidden
        />
      </div>
    </div>
  );
}
