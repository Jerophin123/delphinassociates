"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal, { ImageReveal, WipeImage } from "../site/Reveal";
import { TextLink } from "../site/Button";
import { Roof } from "../site/Marquee";

export default function Intro() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const ySmall = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);
  const yBadge = useTransform(scrollYProgress, [0, 1], ["60%", "-40%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-8, 8]);

  return (
    <section ref={ref} id="about-intro" className="relative overflow-hidden bg-paper py-24 text-ink sm:py-36">
      <div className="container-site">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Eyebrow tone="light">About Delphin Associates</Eyebrow>
            <SplitHeading
              lines={["Building trust", "through quality", { text: "since 1999.", className: "text-gold-600" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl lg:text-[5.5rem]"
            />
          </div>
          <div className="flex flex-col justify-end lg:col-span-5">
            <Reveal>
              <p className="text-xl leading-relaxed text-ink/80 sm:text-2xl">
                We build with transparency, finish on time, and stay after handover.
              </p>
              <p className="mt-6 leading-relaxed text-ink/60">
                Delphin Associates provides building consultancy, construction and project execution for residential, industrial, commercial, institutional and church projects. Our team of engineers works across Tamil Nadu, and our commitment to quality has made us a name clients return to.
              </p>
              <div className="mt-8 flex items-center gap-4 border-t border-ink/10 pt-6">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center bg-ink font-display text-lg font-bold text-gold-400">DS</span>
                <span>
                  <span className="block font-display text-lg font-semibold uppercase tracking-wide">Mr. Delphin P. Stanley</span>
                  <span className="block text-sm text-ink/55">Founder &amp; Managing Director · DCE, B.Tech</span>
                </span>
              </div>
              <TextLink href="/about" tone="dark" className="mt-8">View more about us</TextLink>
            </Reveal>
          </div>
        </div>

        {/* Image composition */}
        <div className="relative mt-20 grid gap-6 sm:mt-28 lg:grid-cols-12">
          <ImageReveal className="aspect-[4/3] lg:col-span-8 lg:aspect-[16/10]">
            <Image src="/projects/church-buildings.jpg" alt="Church building constructed by Delphin Associates" fill sizes="(min-width:1024px) 66vw, 100vw" className="object-cover" />
          </ImageReveal>

          <div className="relative lg:col-span-4">
            <motion.div style={{ y: ySmall }} className="relative aspect-[3/4] w-full overflow-hidden lg:-ml-24 lg:mt-24 lg:w-[calc(100%+6rem)]">
              <WipeImage className="absolute inset-0" delay={0.25}>
                <Image src="/projects/residential-flats.jpg" alt="Residential flats built by Delphin Associates" fill sizes="(min-width:1024px) 33vw, 100vw" className="object-cover" />
              </WipeImage>
              <div className="absolute inset-0 ring-8 ring-inset ring-paper" aria-hidden />
            </motion.div>
          </div>

          <motion.div
            style={{ y: yBadge }}
            className="absolute -bottom-6 left-4 z-10 flex h-40 w-40 flex-col items-center justify-center bg-ink text-center sm:left-10 sm:h-48 sm:w-48 lg:left-[58%]"
          >
            <motion.div style={{ rotate }}>
              <Roof className="mx-auto mb-2 h-6 w-10 text-gold-500" />
            </motion.div>
            <span className="text-gold-metal font-display text-6xl font-bold leading-none sm:text-7xl">25+</span>
            <span className="mt-2 font-display text-xs uppercase tracking-[0.25em] text-paper/70">Years of<br />building</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
