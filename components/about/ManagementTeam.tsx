"use client";

import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import { Roof } from "../site/Marquee";
import Button from "../site/Button";
import { management, technical } from "@/data/site";

export function initials(name: string) {
  return name
    .replace(/Mr\.|Mrs\.|Ms\.|Dr\./gi, "")
    .replace(/[^A-Za-z\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 1)
    .slice(-2)
    .map((t) => t[0].toUpperCase())
    .join("");
}

export default function ManagementTeam({ more, withEngineers = false }: { more?: { href: string; label: string }; withEngineers?: boolean }) {
  return (
    <section id="management-team" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36">
      <div className="container-site">
        <Eyebrow>Leadership</Eyebrow>
        <SplitHeading
          lines={["The people who", { text: "sign off the work.", className: "text-gold-metal" }]}
          className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
        />

        <div className="mt-16 grid gap-6 md:grid-cols-2">
          {management.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.12} as="article" className="group relative overflow-hidden border border-paper/10 bg-ink-800">
              <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-ink-700">
                <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(201,162,74,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(201,162,74,.15)_1px,transparent_1px)] [background-size:32px_32px]" aria-hidden />
                <Roof className="absolute -bottom-6 left-1/2 h-48 w-80 -translate-x-1/2 text-gold-500/10 transition-transform duration-1000 ease-expo group-hover:scale-110" />
                <span className="text-gold-metal relative font-display text-[7rem] font-bold leading-none transition-transform duration-700 ease-expo group-hover:scale-105 sm:text-[9rem]">
                  {initials(m.name)}
                </span>
                {i === 0 && (
                  <span className="absolute left-5 top-5 bg-gold-500 px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink">Founder</span>
                )}
              </div>
              <div className="p-8 sm:p-10">
                <span className="font-display text-xs uppercase tracking-[0.25em] text-gold-400">{m.role}</span>
                <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-wide sm:text-4xl">{m.name}</h3>
                <span className="mt-1 block text-sm text-paper/50">{m.qualifications}</span>
                <p className="mt-6 leading-relaxed text-paper/65">{m.bio}</p>
              </div>
              <span className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-gold-metal transition-transform duration-700 ease-expo group-hover:scale-x-100" aria-hidden />
            </Reveal>
          ))}
        </div>
        {withEngineers && (
          <Reveal className="mt-14 border-t border-paper/10 pt-10">
            <p className="font-display text-xs uppercase tracking-[0.25em] text-paper/50">And our technical team</p>
            <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {technical.map((t) => (
                <li key={t.name} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-gold-500/40 font-display text-sm font-bold text-gold-400">{initials(t.name)}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-sm font-semibold uppercase tracking-wide text-paper">{t.name.replace(/^Mr\.\s*/, "")}</span>
                    <span className="block truncate text-xs text-paper/50">{t.qualifications}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
        {more && (
          <Reveal className="mt-14">
            <Button href={more.href} variant="outline-light">{more.label}</Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}
