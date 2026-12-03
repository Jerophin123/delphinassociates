"use client";

import { ArrowUpRight } from "lucide-react";
import { WipeImage } from "../site/Reveal";
import { company } from "@/data/site";

export default function MapSection() {
  const mapQuery = `Delphin Associates, ${company.address}`;
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const mapsAppUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;

  return (
    <section className="relative h-[60svh] min-h-[420px] overflow-hidden bg-ink">
      <WipeImage className="absolute inset-0">
        <iframe
          src={mapEmbedUrl}
          className="absolute inset-0 h-full w-full [filter:grayscale(1)_invert(0.92)_contrast(0.9)_sepia(0.25)]"
          style={{ border: 0 }}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Delphin Associates location map"
          allowFullScreen
        />
      </WipeImage>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-paper to-transparent" aria-hidden />
      <a
        href={mapsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group absolute bottom-6 left-5 flex max-w-sm items-center gap-5 bg-ink p-6 text-paper shadow-2xl sm:bottom-10 sm:left-10"
      >
        <span>
          <span className="block font-display text-xs uppercase tracking-[0.25em] text-gold-400">Visit us</span>
          <span className="mt-2 block text-sm leading-relaxed text-paper/80">{company.address}</span>
        </span>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-gold-metal text-ink transition-transform duration-500 group-hover:rotate-45">
          <ArrowUpRight className="h-5 w-5" aria-hidden />
        </span>
      </a>
    </section>
  );
}
