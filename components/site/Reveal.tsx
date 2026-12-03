"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

type RevealProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  x?: number;
  className?: string;
  as?: "div" | "li" | "article" | "figure" | "section";
  once?: boolean;
} & Omit<HTMLMotionProps<"div">, "children">;

/** Fade + rise into view. The workhorse entrance used across the site. */
export default function Reveal({ children, delay = 0, y = 40, x = 0, className, as = "div", once = true, ...rest }: RevealProps) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration: 1, delay, ease: EASE }}
      className={className}
      data-reveal
      {...rest}
    >
      {children}
    </Comp>
  );
}

/* ---------- Image curtain wipes ----------
 * Plain CSS transitions toggled by one IntersectionObserver on the UNCLIPPED outer box:
 *  - Browsers (Safari, and now Chrome/Edge too) treat an element clipped by
 *    clip-path: inset(100% …) as not visible, so observing the clipped layer never fired.
 *  - The curtain starts 1px open (not fully shut) so lazy-loading still sees the image as
 *    on screen and downloads it ahead of the wipe (a fully clipped lazy image never loads).
 * Start states, transitions and reduced-motion live in globals.css (.wipe-*).
 */
function useWipe(play?: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = setTimeout(() => setSeen(true)); // very old browsers: just show it
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return { ref, wiped: seen && play !== false };
}

type WipeProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  from?: "bottom" | "left";
  /** For images that should wait for something else (e.g. the splash screen). */
  play?: boolean;
};

function Wipe({ children, className, delay = 0, from = "bottom", play, scope }: WipeProps & { scope: "all" | "desktop" }) {
  const { ref, wiped } = useWipe(play);
  return (
    <div
      ref={ref}
      data-wipe={scope}
      data-from={from}
      data-wiped={wiped ? "" : undefined}
      style={{ "--wipe-delay": `${delay}s` } as CSSProperties}
      className={`overflow-hidden ${className}`}
    >
      <div data-reveal className="wipe-clip absolute inset-0">
        <div data-reveal className="wipe-scale absolute inset-0">
          {children}
        </div>
      </div>
    </div>
  );
}

/** Curtain wipe on every device (the original section images). Wrapper is a sized box. */
export function ImageReveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  return (
    <Wipe scope="all" delay={delay} className={`relative ${className}`}>
      {children}
    </Wipe>
  );
}

/**
 * Desktop-only curtain wipe for an image already inside a sized, positioned box:
 *   <WipeImage className="absolute inset-0"><Image fill … /></WipeImage>
 * Phones/tablets show the image immediately with no animation.
 */
export function WipeImage({ children, className = "", from = "bottom", delay = 0, play }: WipeProps) {
  return (
    <Wipe scope="desktop" delay={delay} from={from} play={play} className={className}>
      {children}
    </Wipe>
  );
}
