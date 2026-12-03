"use client";

import Link from "next/link";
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
    <footer ref={ref} className="relative overflow-hidden border-t border-gold-500/20 bg-ink-900 text-paper/60" itemScope itemType="https://schema.org/Organization">
      <meta itemProp="name" content={company.name} />
      <div className="container-site pt-20 sm:pt-28">
        <div className="grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Image src="/logo.jpg" alt="Delphin Associates logo" width={2726} height={1544} className="h-20 w-auto" sizes="160px" itemProp="logo" />
            <p className="mt-6 max-w-sm text-sm leading-relaxed" itemProp="description">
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
                  <a href={company.loginUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-paper">Client Login</a>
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
                <li className="flex gap-3" itemProp="address" itemScope itemType="https://schema.org/PostalAddress">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
                  <span itemProp="streetAddress">{company.address}</span>
                </li>
                {company.phones.map((p) => (
                  <li key={p.href}>
                    <a href={p.href} className="flex gap-3 transition-colors hover:text-paper" itemProp="telephone">
                      <Phone className="h-4 w-4 shrink-0 text-gold-500" aria-hidden /> {p.label}
                    </a>
                  </li>
                ))}
                {company.emails.map((e) => (
                  <li key={e}>
                    <a href={`mailto:${e}`} className="flex gap-3 break-all transition-colors hover:text-paper" itemProp="email">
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

      {/* Giant wordmark, fused into the footer: it rises out of a gold glow and
          its top dissolves into the footer ground instead of sitting as a block. */}
      <div className="pointer-events-none relative -mt-6 select-none overflow-hidden pb-6 pt-16 sm:-mt-10 sm:pb-10" aria-hidden>
        <div className="absolute inset-x-0 bottom-0 h-full bg-[radial-gradient(ellipse_60%_70%_at_50%_100%,rgba(201,162,74,0.18),transparent_70%)]" />
        <motion.div
          style={{ y: wordY }}
          className="relative flex flex-col items-center text-center [mask-image:linear-gradient(to_bottom,transparent_0%,black_42%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,black_42%)]"
        >
          <p className="text-gold-metal pl-[0.2em] font-logo text-[11.5vw] font-bold uppercase leading-[0.9] tracking-[0.2em]">Delphin</p>
          {/* padding-left offsets the trailing letter-spacing so the word sits truly centred */}
          <p className="text-gold-metal mt-[1.2vw] pl-[0.3em] font-logo text-[4.4vw] font-bold uppercase leading-none tracking-[0.3em]">
            Associates
          </p>
        </motion.div>
      </div>

      <div className="container-site">
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 border-t border-gold-500/20 py-8 text-xs sm:flex-row sm:items-center">
          <p>© {year} Delphin Associates. All rights reserved. You Dream. We Build. Since 1999.</p>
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
