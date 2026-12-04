"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import BrandLogo from "./site/BrandLogo";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, HardHat, Mail, Phone } from "lucide-react";
import { FaInstagram, FaLinkedin } from "react-icons/fa";
import { FaXTwitter, FaThreads } from "react-icons/fa6";
import Button from "./site/Button";
import { company, navItems } from "@/data/site";

const EASE = [0.16, 1, 0.3, 1] as const;

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  // True when the section directly under the bar has a light background
  const [onLight, setOnLight] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let last = window.scrollY;

    /** Sample the page just under the bar and decide light vs dark ground. */
    const detectGround = () => {
      const probeY = 72;
      const xs = [window.innerWidth * 0.25, window.innerWidth * 0.5, window.innerWidth * 0.75];
      let lightVotes = 0;
      for (const x of xs) {
        const stack = document.elementsFromPoint(x, probeY);
        const target = stack.find((el) => !headerRef.current?.contains(el) && !el.closest("[data-chatbot]"));
        let el: Element | null = target ?? null;
        let lum = 0;
        while (el) {
          const bg = getComputedStyle(el).backgroundColor;
          const m = bg.match(/rgba?\(([^)]+)\)/);
          if (m) {
            const [r, g, b, a = "1"] = m[1].split(",").map((v) => v.trim());
            if (parseFloat(a) > 0.5) {
              lum = (0.2126 * +r + 0.7152 * +g + 0.0722 * +b) / 255;
              break;
            }
          }
          el = el.parentElement;
        }
        if (lum > 0.55) lightVotes++;
      }
      setOnLight(lightVotes >= 2);
    };
    let ticking = false;
    let lastProbe = 0;
    let probeTimer = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      // Hide while scrolling down past the fold, reveal on scroll up
      if (y > 400 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y < 400) setHidden(false);
      last = y;
      // The light/dark probe forces style + layout work (elementsFromPoint, computed
      // styles), so run it ~6x a second while scrolling, plus once when scrolling stops.
      const now = performance.now();
      clearTimeout(probeTimer);
      if (now - lastProbe > 160) {
        lastProbe = now;
        detectGround();
      } else {
        probeTimer = window.setTimeout(detectGround, 180);
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    // Re-check after route content and images settle
    const t = setTimeout(update, 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const el = document.documentElement;
    if (open) {
      el.classList.add("lenis-stopped");
      document.body.style.overflow = "hidden";
    } else {
      el.classList.remove("lenis-stopped");
      document.body.style.overflow = "";
    }
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const light = onLight && !open;

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={{ y: -120 }}
        animate={{ y: hidden && !open ? -120 : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="edge-free fixed inset-x-0 top-0 z-50"
      >
        <div className="edge-free-head">
        {/* Utility bar */}
        <div
          className={`hidden overflow-hidden border-b border-paper/10 bg-ink-900 text-paper/60 transition-all duration-500 lg:block ${
            scrolled ? "max-h-0 border-transparent" : "max-h-12"
          }`}
        >
          <div className="container-site flex h-10 items-center justify-between text-xs">
            <div className="flex items-center gap-7">
              <a href={company.phones[0].href} className="flex items-center gap-2 transition-colors hover:text-gold-400">
                <Phone className="h-3.5 w-3.5 text-gold-500" aria-hidden /> {company.phones[0].label}
              </a>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden />
                <div className="flex items-center gap-3">
                  <a href={`mailto:${company.emails[0]}`} className="transition-colors hover:text-gold-400">
                    {company.emails[0]}
                  </a>
                  <span aria-hidden="true">|</span>
                  <a href={`mailto:${company.emails[1]}`} className="transition-colors hover:text-gold-400">
                    {company.emails[1]}
                  </a>
                </div>
              </div>
              <span className="flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-gold-500" aria-hidden /> {company.hours}
              </span>
            </div>
            <div className="flex items-center gap-5">
              <a href={company.loginUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 transition-colors hover:text-gold-400">
                <HardHat className="h-3.5 w-3.5 text-gold-500" aria-hidden /> Admin Login
              </a>
              <span className="h-3 w-px bg-paper/20" aria-hidden />
              <Socials className="h-3.5 w-3.5" />
            </div>
          </div>
        </div>

        {/* Main bar */}
        <div
          // The bar's colour also fills the iPhone status-bar strip (safe-area padding),
          // and goes fully transparent while the header is slid away: iOS 26 Safari
          // samples fixed elements at the top edge to colour its status bar.
          className={`pt-[env(safe-area-inset-top)] transition-[background-color,backdrop-filter,border-color] duration-500 ${
            hidden && !open
              ? "border-b border-transparent bg-transparent"
              : light
              ? "border-b border-ink/10 bg-paper/90 shadow-[0_8px_30px_rgba(5,9,14,0.06)] backdrop-blur-md lg:backdrop-blur-xl"
              : scrolled || open
              ? "border-b border-gold-500/20 bg-ink/90 backdrop-blur-md lg:backdrop-blur-xl"
              : "border-b border-transparent bg-transparent"
          }`}
        >
          <nav className="container-site flex h-20 items-center justify-between gap-6 lg:h-24" aria-label="Main navigation">
            <Link href="/" className="relative z-10 shrink-0" aria-label="Delphin Associates home">
              <BrandLogo tone={light ? "light" : "dark"} priority />
            </Link>

            <ul className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`group relative block px-4 py-2 font-display text-[15px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 ${
                        active ? (light ? "text-gold-700" : "text-gold-400") : light ? "text-ink/80 hover:text-ink" : "text-paper/85 hover:text-paper"
                      }`}
                    >
                      {item.name}
                      <span
                        className={`absolute bottom-0 left-4 right-4 h-[2px] origin-left bg-gold-500 transition-transform duration-500 ease-expo ${
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        }`}
                        aria-hidden
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-3">
              <a
                href={company.phones[0].href}
                className="hidden items-center gap-3 xl:flex"
                aria-label={`Call ${company.phones[0].label}`}
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-full border transition-colors duration-500 ${light ? "border-gold-700/40 text-gold-700" : "border-gold-500/40 text-gold-400"}`}>
                  <Phone className="h-4 w-4" aria-hidden />
                </span>
                <span className="leading-tight">
                  <span className={`block text-[10px] uppercase tracking-[0.2em] transition-colors duration-500 ${light ? "text-ink/50" : "text-paper/50"}`}>Call us</span>
                  <span className={`block font-display text-base font-semibold tracking-wide transition-colors duration-500 ${light ? "text-ink" : "text-paper"}`}>{company.phones[0].label}</span>
                </span>
              </a>
              <Button href="/contact" className="hidden sm:inline-flex">Get a Quote</Button>

              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                className={`relative z-10 flex h-12 w-12 flex-col items-center justify-center gap-[6px] border transition-colors duration-500 lg:hidden ${light ? "border-ink/20" : "border-paper/20"}`}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
              >
                <span className={`block h-[2px] w-6 transition-transform ${light ? "bg-ink" : "bg-paper"} duration-500 ease-expo ${open ? "translate-y-[4px] rotate-45" : ""}`} />
                <span className={`block h-[2px] w-6 bg-gold-500 transition-transform duration-500 ease-expo ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </button>
            </div>
          </nav>
        </div>
        </div>
      </motion.header>

      {/* Mobile overlay menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="fixed inset-0 z-[48] flex h-[100dvh] flex-col overflow-y-auto overscroll-contain bg-ink pt-[calc(5rem+env(safe-area-inset-top))] lg:hidden"
            data-lenis-prevent
          >
            {/* Everything is sized from the screen height so the whole menu fits without scrolling */}
            <div className="mobile-menu-body container-site flex min-h-fit flex-1 flex-col pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
              <ul className="flex min-h-fit flex-1 flex-col justify-center border-t border-paper/10">
                {navItems.map((item, i) => (
                  <li key={item.href} className="overflow-hidden border-b border-paper/10">
                    <motion.div
                      initial={{ y: "100%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.8, delay: 0.2 + i * 0.06, ease: EASE }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={`flex items-center justify-between py-[1.3svh] font-display text-[clamp(1.6rem,5.2svh,3rem)] font-bold uppercase leading-none tracking-tight ${
                          isActive(item.href) ? "text-gold-metal" : "text-paper"
                        }`}
                      >
                        {item.name}
                        <span className="text-xs font-medium tracking-[0.2em] text-paper/30">0{i + 1}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.6, ease: EASE }}
                className="shrink-0 space-y-[1.8svh] pt-[2.2svh]"
              >
                <Button href="/contact" onClick={() => setOpen(false)} className="w-full justify-between">
                  Get a free quote
                </Button>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[13px] text-paper/65">
                  {company.phones.map((p) => (
                    <a key={p.href} href={p.href} className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden /> {p.label}
                    </a>
                  ))}
                  <div className="col-span-2 flex items-start gap-2">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-gold-500" aria-hidden />
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <a href={`mailto:${company.emails[0]}`} className="transition-colors hover:text-gold-400">
                        {company.emails[0]}
                      </a>
                      <span aria-hidden="true">|</span>
                      <a href={`mailto:${company.emails[1]}`} className="transition-colors hover:text-gold-400">
                        {company.emails[1]}
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-paper/10 pt-[1.8svh]">
                  <div className="flex gap-5 text-paper/70">
                    <Socials className="h-[18px] w-[18px]" />
                  </div>
                  <a href={company.loginUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-display text-xs font-semibold uppercase tracking-[0.18em] text-paper/70">
                    <HardHat className="h-4 w-4 text-gold-500" aria-hidden /> Admin Login
                  </a>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Socials({ className = "h-4 w-4" }: { className?: string }) {
  const links = [
    { href: company.socials.instagram, label: "Instagram", Icon: FaInstagram },
    { href: company.socials.x, label: "X (formerly Twitter)", Icon: FaXTwitter },
    { href: company.socials.linkedin, label: "LinkedIn", Icon: FaLinkedin },
    { href: company.socials.threads, label: "Threads", Icon: FaThreads },
  ];
  return (
    <>
      {links.map(({ href, label, Icon }) => (
        <a key={label} href={href} target="_blank" rel="noopener noreferrer me" aria-label={label} className="transition-colors hover:text-gold-400">
          <Icon className={className} />
        </a>
      ))}
    </>
  );
}
