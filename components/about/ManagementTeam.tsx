"use client";

import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import { Roof } from "../site/Marquee";
import Button from "../site/Button";
import { management, technical } from "@/data/site";

export function initials(name: string) {
  const tokens = name
    .replace(/Mr\.|Mrs\.|Ms\.|Dr\./gi, "")
    .replace(/[^A-Za-z\s]/g, " ")
    .trim()
    .split(/\s+/);
  const words = tokens.filter((t) => t.length > 1);
  // "P.T. Gopi" has one full word: pair the first initial with it -> "PG"
  const picked = words.length >= 2 ? words.slice(-2) : [tokens[0], tokens[tokens.length - 1]].filter(Boolean);
  return [...new Set(picked)].map((t) => t[0].toUpperCase()).join("");
}

export default function ManagementTeam({ more, withEngineers = false }: { more?: { href: string; label: string }; withEngineers?: boolean }) {
  const [founder, ...leads] = management;
  return (
    <section id="management-team" className="relative overflow-hidden bg-ink py-24 text-paper sm:py-36">
      <div className="container-site">
        <Eyebrow>Leadership</Eyebrow>
        <SplitHeading
          lines={["The people who", { text: "sign off the work.", className: "text-gold-metal" }]}
          className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
        />

        {/* Founder: a section of its own */}
        <Reveal as="article" className="group relative mt-16 overflow-hidden border border-gold-500/25 bg-ink-800">
          <div className="grid lg:grid-cols-12">
            <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-ink-700 lg:col-span-5 lg:aspect-auto lg:min-h-[26rem]">
              <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(231,174,48,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(231,174,48,.15)_1px,transparent_1px)] [background-size:32px_32px]" aria-hidden />
              <Roof className="absolute -bottom-6 left-1/2 h-56 w-96 -translate-x-1/2 text-gold-500/10 transition-transform duration-1000 ease-expo group-hover:scale-110" />
              <span className="text-gold-metal relative font-display text-[8rem] font-bold leading-none transition-transform duration-700 ease-expo group-hover:scale-105 sm:text-[11rem]">
                {initials(founder.name)}
              </span>
              <span className="absolute left-5 top-5 bg-gold-500 px-3 py-1 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink">Founder</span>
            </div>
            <div className="flex flex-col justify-center p-8 sm:p-12 lg:col-span-7 lg:p-16">
              <span className="font-display text-xs uppercase tracking-[0.25em] text-gold-400">{founder.role}</span>
              <h3 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.95] tracking-wide sm:text-6xl">{founder.name}</h3>
              <span className="mt-2 block text-sm text-paper/50">{founder.qualifications}</span>
              <span className="mt-8 block h-px w-16 bg-gold-metal" aria-hidden />
              {founder.bio && <p className="mt-8 max-w-2xl text-lg leading-relaxed text-paper/70">{founder.bio}</p>}
              <span className="mt-8 font-display text-sm uppercase tracking-[0.3em] text-gold-300">Est. 1999</span>
            </div>
          </div>
          <span className="absolute bottom-0 left-0 h-[3px] w-full origin-left scale-x-0 bg-gold-metal transition-transform duration-700 ease-expo group-hover:scale-x-100" aria-hidden />
        </Reveal>

        {/* Management team leaders */}
        <Reveal className="mt-16 flex items-center gap-4">
          <span className="font-display text-xs uppercase tracking-[0.25em] text-paper/50">Management team</span>
          <span className="h-px flex-1 bg-paper/10" aria-hidden />
        </Reveal>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {leads.map((m, i) => (
            <Reveal key={m.name} delay={i * 0.12} as="article" className="group relative overflow-hidden border border-paper/10 bg-ink-800">
              <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-ink-700">
                <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(231,174,48,.15)_1px,transparent_1px),linear-gradient(90deg,rgba(231,174,48,.15)_1px,transparent_1px)] [background-size:32px_32px]" aria-hidden />
                <Roof className="absolute -bottom-6 left-1/2 h-48 w-80 -translate-x-1/2 text-gold-500/10 transition-transform duration-1000 ease-expo group-hover:scale-110" />
                <span className="text-gold-metal relative font-display text-[7rem] font-bold leading-none transition-transform duration-700 ease-expo group-hover:scale-105 sm:text-[9rem]">
                  {initials(m.name)}
                </span>
              </div>
              <div className="p-8 sm:p-10">
                <span className="font-display text-xs uppercase tracking-[0.25em] text-gold-400">{m.role}</span>
                <h3 className="mt-3 font-display text-3xl font-bold uppercase tracking-wide sm:text-4xl">{m.name}</h3>
                <span className="mt-1 block text-sm text-paper/50">{m.qualifications}</span>
                {m.bio && <p className="mt-6 leading-relaxed text-paper/65">{m.bio}</p>}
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
