"use client";

import { ClipboardCheck, HardHat, LifeBuoy, MessageSquare, ShieldCheck, Timer } from "lucide-react";
import Eyebrow from "../site/Eyebrow";
import SplitHeading from "../site/SplitHeading";
import Reveal from "../site/Reveal";
import Button from "../site/Button";
import { strengths } from "@/data/site";

const ICONS = [ShieldCheck, Timer, HardHat, MessageSquare, ClipboardCheck, LifeBuoy];

/** Why choose us: six commitments on a ruled grid. */
export default function OrganizationStrengths({ tone = "light", more, limit }: { tone?: "light" | "dark"; more?: { href: string; label: string }; limit?: number }) {
  const dark = tone === "dark";
  return (
    <section id="why-us" className={`relative overflow-hidden py-24 sm:py-36 ${dark ? "bg-ink text-paper" : "bg-paper text-ink"}`}>
      <div className="container-site">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow tone={dark ? "dark" : "light"}>Why Delphin</Eyebrow>
            <SplitHeading
              lines={["Six promises", { text: "on every site.", className: dark ? "text-gold-metal" : "text-gold-600" }]}
              className="mt-6 font-display text-5xl font-bold uppercase leading-[0.92] tracking-tight sm:text-7xl"
            />
          </div>
          <Reveal className="lg:col-span-5">
            <p className={`leading-relaxed ${dark ? "text-paper/60" : "text-ink/60"}`}>
              These aren&apos;t slogans; they&apos;re how we&apos;ve worked since the first project in 1999, and why so many of our clients come back.
            </p>
          </Reveal>
        </div>

        <div className={`mt-16 grid sm:grid-cols-2 lg:grid-cols-3 ${dark ? "border-paper/15" : "border-ink/15"} border-l border-t`}>
          {strengths.slice(0, limit ?? strengths.length).map((s, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal
                key={s.title}
                delay={(i % 3) * 0.1}
                className={`group relative overflow-hidden border-b border-r p-8 sm:p-10 ${dark ? "border-paper/15" : "border-ink/15"}`}
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-ink transition-transform duration-700 ease-expo group-hover:scale-y-100" aria-hidden />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <span className="flex h-14 w-14 items-center justify-center bg-gold-metal text-ink">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <span className={`font-display text-sm transition-colors duration-500 group-hover:text-gold-400 ${dark ? "text-paper/40" : "text-ink/40"}`}>0{i + 1}</span>
                  </div>
                  <h3 className={`mt-10 font-display text-2xl font-bold uppercase tracking-wide transition-colors duration-500 group-hover:text-paper`}>{s.title}</h3>
                  <p className={`mt-3 leading-relaxed transition-colors duration-500 group-hover:text-paper/65 ${dark ? "text-paper/60" : "text-ink/60"}`}>{s.description}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
        {more && (
          <Reveal className="mt-14">
            <Button href={more.href} variant={dark ? "outline-light" : "outline-dark"}>{more.label}</Button>
          </Reveal>
        )}
      </div>
    </section>
  );
}
