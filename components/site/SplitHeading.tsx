"use client";

import { motion, useInView } from "framer-motion";
import { useRef, type ElementType } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

type Line = string | { text: string; className?: string };

/**
 * Heading whose lines rise out of a mask, word by word, when scrolled into view.
 * Pass several lines to control the line breaks of big display type.
 *
 * Visibility is observed on the heading itself, not on each word: the words
 * start fully clipped by their overflow mask, so an observer on a word would
 * never report it as visible and the text would stay hidden.
 */
export default function SplitHeading({
  lines,
  as: Tag = "h2",
  className = "",
  delay = 0,
  animateOnMount = false,
  play,
}: {
  lines: Line[];
  as?: ElementType;
  className?: string;
  delay?: number;
  animateOnMount?: boolean;
  /** When set, overrides both triggers: words rise only once this is true. */
  play?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = play ?? (animateOnMount || inView);

  let wordIndex = 0;
  const label = lines.map((l) => (typeof l === "string" ? l : l.text)).join(" ");

  return (
    <Tag ref={ref} className={className} aria-label={label}>
      {lines.map((line, li) => {
        const text = typeof line === "string" ? line : line.text;
        const lineClass = typeof line === "string" ? "" : line.className ?? "";
        const words = text.split(" ");
        return (
          <span key={li} className="block" aria-hidden>
            {words.map((word, wi) => {
              const i = wordIndex++;
              return (
                <span key={wi} className="inline-block overflow-hidden pb-[0.1em] -mb-[0.1em] align-bottom">
                  <motion.span
                    className={`inline-block ${lineClass}`}
                    initial={{ y: "110%" }}
                    animate={{ y: show ? "0%" : "110%" }}
                    transition={{ duration: 1.1, delay: delay + i * 0.07, ease: EASE }}
                  >
                    {word}
                    {wi < words.length - 1 ? " " : ""}
                  </motion.span>
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
