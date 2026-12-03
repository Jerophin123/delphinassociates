"use client";

import Link from "next/link";
import BrandLogo from "./site/BrandLogo";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { Socials } from "./Header";
import { company, navItems, services } from "@/data/site";

export default function Footer() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const wordY = useTransform(scrollYProgress, [0, 1], ["60%", "0%"]);
  const year = new Date().getFullYear();

  return (
    <footer ref={ref} className="relative isolate overflow-hidden border-t border-gold-500/20 bg-ink-900 text-paper/60">
      {/* DEL badge as a colourless background watermark, tucked into the bottom-right
          corner behind the content (takes no layout space). Greyscale + screen blend so
          the badge's dark disc melts away and only its lines remain. */}
      <motion.div
        style={{ y: wordY }}
        className="pointer-events-none absolute -bottom-16 -right-16 -z-10 aspect-square w-[18rem] select-none sm:-bottom-24 sm:-right-24 sm:w-[30rem] lg:w-[36rem]"
        aria-hidden
      >
        <Image
          src="/logo-del.png"
          alt=""
          fill
          sizes="(min-width:1024px) 576px, (min-width:640px) 480px, 288px"
          className="object-contain opacity-[0.16] mix-blend-screen [filter:grayscale(1)_brightness(1.8)_contrast(1.2)]"
        />
      </motion.div>
      <div className="container-site pt-20 sm:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo size="lg" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed">
              Civil engineers and contractors building homes, factories, campuses and churches across Tamil Nadu since 1999.
            </p>
            <div className="mt-8 flex gap-5 text-paper/70">
              <Socials className="h-5 w-5" />
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h4 className="mb-6 font-display text-sm font-semibold uppercase tracking-[0.25em] text-gold-400">Company</h4>
              <ul className="space-y-3 text-sm">
                {navItems.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className="transition-colors hover:text-paper">{n.name}</Link>
                  </li>
                ))}
                <li>
                  <a href={company.loginUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-paper">Admin Login</a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-6 font-display text-sm font-semibold uppercase tracking-[0.25em] text-gold-400">Services</h4>
              <ul className="space-y-3 text-sm">
                {services.map((s) => (
                  <li key={s.slug}>
                    <Link href={`/services#${s.slug}`} className="transition-colors hover:text-paper">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="mb-6 font-display text-sm font-semibold uppercase tracking-[0.25em] text-gold-400">Head Office</h4>
              <ul className="space-y-4 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
                  <span>{company.address}</span>
                </li>
                {company.phones.map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="flex gap-3 transition-colors hover:text-paper">
                      <Phone className="h-4 w-4 shrink-0 text-gold-500" aria-hidden /> {p.label}
                    </a>
                  </li>
                ))}
                {company.emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="flex gap-3 break-all transition-colors hover:text-paper">
                      <Mail className="h-4 w-4 shrink-0 text-gold-500" aria-hidden /> {e}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Banking details */}
        <div className="mt-16 grid gap-6 border-t border-paper/10 pt-10 sm:grid-cols-3">
          {company.banks.map((b) => (
            <div key={b.account} className="text-xs">
              <p className="font-display text-sm font-semibold uppercase tracking-[0.15em] text-paper">{b.bank}</p>
              <p className="mt-1 tabular-nums">A/C No. {b.account}</p>
              <p>{b.branch}</p>
            </div>
          ))}
        </div>

      </div>


      <div className="container-site">
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 border-t border-gold-500/20 py-8 text-xs sm:flex-row sm:items-center">
          <p>© {year} Delphin Associates. All rights reserved. We Create Comfort. Since 1999.</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex items-center gap-3 font-display text-sm font-semibold uppercase tracking-[0.2em] text-paper"
          >
            Back to top
            <span className="flex h-10 w-10 items-center justify-center border border-gold-500/40 text-gold-400 transition-colors group-hover:bg-gold-500 group-hover:text-ink">
              <ArrowUp className="h-4 w-4" aria-hidden />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
