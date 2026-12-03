"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { WipeImage } from "../site/Reveal";
import { ArrowUpRight, MapPin, Search, X } from "lucide-react";
import projectsData from "@/data/projects.json";

type Project = {
  id: number;
  title: string;
  category: string;
  location: string;
  description: string;
  year?: string;
  image?: string;
};

const CATEGORIES = ["All", "Church", "Residential", "Industrial", "Institutional", "Infrastructure"];
const SORTS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "title", label: "A - Z" },
] as const;

export default function ProjectGallery() {
  const projects = projectsData as Project[];
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<(typeof SORTS)[number]["value"]>("newest");

  const counts = useMemo(() => {
    const c: Record<string, number> = { All: projects.length };
    projects.forEach((p) => (c[p.category] = (c[p.category] ?? 0) + 1));
    return c;
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects
      .filter((p) => category === "All" || p.category === category)
      .filter((p) => !q || `${p.title} ${p.location} ${p.category} ${p.description}`.toLowerCase().includes(q))
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title);
        const d = Number(a.year ?? 0) - Number(b.year ?? 0);
        return sortBy === "newest" ? -d : d;
      });
  }, [projects, category, query, sortBy]);

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-col gap-6 border-b border-ink/15 pb-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {CATEGORIES.map((c) => {
            const active = category === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                aria-pressed={active}
                className={`relative px-4 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.15em] transition-colors duration-300 ${
                  active ? "text-paper" : "text-ink/60 hover:text-ink"
                }`}
              >
                {active && <motion.span layoutId="cat-pill" className="absolute inset-0 bg-ink" transition={{ type: "spring", stiffness: 400, damping: 35 }} />}
                <span className="relative">
                  {c} <span className={active ? "text-gold-400" : "text-ink/35"}>{counts[c] ?? 0}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-3">
          <label className="relative flex-1 lg:w-72">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or location"
              className="h-12 w-full border border-ink/20 bg-transparent pl-11 pr-10 text-sm outline-none transition-colors placeholder:text-ink/40 focus:border-gold-600"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
          <label className="relative">
            <span className="sr-only">Sort projects</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-12 appearance-none border border-ink/20 bg-transparent px-4 pr-9 font-display text-sm font-semibold uppercase tracking-[0.15em] outline-none focus:border-gold-600"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink/50" aria-hidden>▾</span>
          </label>
        </div>
      </div>

      <p className="mt-6 font-display text-sm uppercase tracking-[0.2em] text-ink/50" aria-live="polite">
        Showing {filtered.length} {filtered.length === 1 ? "project" : "projects"}
        {category !== "All" ? ` · ${category}` : ""}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-10 border border-dashed border-ink/20 py-20 text-center">
          <p className="font-display text-2xl font-bold uppercase">No projects found</p>
          <p className="mt-2 text-ink/55">Try a different search or category.</p>
        </div>
      ) : (
        <motion.div layout className="mt-10 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <motion.article
                layout
                key={p.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.6, delay: Math.min(i, 8) * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className={i % 3 === 1 ? "lg:mt-16" : ""}
              >
                <Link href={`/projects/${p.id}`} className="group block" aria-label={`${p.title} - view project`}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-ink">
                    {p.image && (
                      <WipeImage className="absolute inset-0" delay={(i % 3) * 0.1}>
                        <Image
                          src={p.image}
                          alt={`${p.title} - ${p.category} construction project by Delphin Associates in ${p.location}`}
                          fill
                          sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                          className="object-cover transition-transform duration-1000 ease-expo group-hover:scale-110"
                        />
                      </WipeImage>
                    )}
                    <div className="absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/40" />
                    <span className="absolute left-0 top-0 bg-paper px-3 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink">{p.category}</span>
                    <span className="absolute bottom-5 right-5 flex h-14 w-14 scale-50 items-center justify-center rounded-full bg-gold-metal text-ink opacity-0 transition-all duration-500 ease-expo group-hover:scale-100 group-hover:opacity-100">
                      <ArrowUpRight className="h-5 w-5" aria-hidden />
                    </span>
                  </div>
                  <div className="mt-5 flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-bold uppercase leading-tight tracking-tight transition-colors group-hover:text-gold-700">{p.title}</h3>
                      <p className="mt-1.5 flex items-center gap-2 text-sm text-ink/55">
                        <MapPin className="h-3.5 w-3.5 text-gold-600" aria-hidden /> {p.location}
                      </p>
                    </div>
                    {p.year && <span className="font-display text-lg text-ink/40">{p.year}</span>}
                  </div>
                </Link>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
