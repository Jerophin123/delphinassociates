"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Inertial smooth scrolling (Lenis). Disabled for users who prefer reduced
 * motion and on touch devices, where native scrolling already feels right.
 */
export default function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Tells the fail-safe script in layout.tsx that JS is running fine.
    (window as Window & { __daHydrated?: boolean }).__daHydrated = true;
    document.documentElement.classList.remove("reveal-fallback");
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // New route: jump to the linked section (e.g. /about#why-us), else to the top
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) {
      lenisRef.current?.scrollTo(0, { immediate: true });
      return;
    }
    // Wait a beat for the new page's sections to mount
    const t = setTimeout(() => {
      const el = document.querySelector(hash);
      if (!el) return;
      if (lenisRef.current) lenisRef.current.scrollTo(el as HTMLElement, { offset: -90 });
      else el.scrollIntoView();
    }, 300);
    return () => clearTimeout(t);
  }, [pathname]);

  return null;
}
