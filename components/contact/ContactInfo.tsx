"use client";

import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Reveal from "../site/Reveal";
import { Socials } from "../Header";
import { company } from "@/data/site";

export default function ContactInfo() {
  const rows = [
    {
      icon: Phone,
      label: "Call",
      content: company.phones.map((p) => (
        <a key={p.href} href={p.href} className="block font-display text-2xl font-semibold tracking-wide transition-colors hover:text-gold-400">
          {p.label}
        </a>
      )),
    },
    {
      icon: Mail,
      label: "Email",
      content: company.emails.map((e) => (
        <a key={e} href={`mailto:${e}`} className="block break-all transition-colors hover:text-gold-400">
          {e}
        </a>
      )),
    },
    { icon: MapPin, label: "Head office", content: <p>{company.address}</p> },
    { icon: Clock, label: "Hours", content: <p>{company.hours}<br /><span className="text-paper/50">Sunday closed</span></p> },
  ];

  return (
    <div className="relative h-full overflow-hidden bg-ink p-8 text-paper sm:p-12 grain">
      <div className="relative">
        <span className="eyebrow text-gold-400">
          <span className="block h-px w-10 bg-current" aria-hidden />
          Direct lines
        </span>
        <ul className="mt-10 space-y-8">
          {rows.map(({ icon: Icon, label, content }, i) => (
            <Reveal as="li" key={label} delay={i * 0.08} y={20} className="flex gap-5 border-b border-paper/10 pb-8 last:border-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-gold-500/40 text-gold-400">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="text-paper/80">
                <span className="mb-2 block font-display text-xs uppercase tracking-[0.25em] text-paper/45">{label}</span>
                {content}
              </div>
            </Reveal>
          ))}
        </ul>
        <div className="mt-4">
          <span className="font-display text-xs uppercase tracking-[0.25em] text-paper/45">Associates</span>
          <ul className="mt-2 text-sm text-paper/70">
            {company.associates.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 flex gap-5 text-paper/70">
          <Socials className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}
