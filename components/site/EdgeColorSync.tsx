"use client";

import { useEffect, useRef } from "react";

/**
 * iOS 26 Safari tints its status bar and bottom toolbar with solid colours. It reads
 * them from opaque position:fixed elements pinned to each edge, re-checking while the
 * page scrolls; with none it falls back to the page background, which it effectively
 * reads once (so a single near-black or cream band showed at both edges).
 *
 * On mobile Safari only (html.ios-safari, set by the inline script in app/layout.tsx)
 * this pins a thin strip to each edge and keeps each strip's colour equal to the
 * content at that edge, so both bars blend into whatever section is there.
 *
 * Sections can steer it:
 *   data-edge-color="#hex"   colour while the element is at an edge
 *   data-edge-bottom="#hex"  different colour when it is at the BOTTOM edge
 *   data-edge-dim="0.52"     photo section: sample its <img> top and darken it this much
 *                            towards the site ink (matches the overlays); ink at bottom
 * Otherwise the first opaque CSS background-color at that edge is used.
 */
const INK: [number, number, number] = [5, 9, 14];

const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");

function parseRgb(c: string): [number, number, number, number] | null {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
  return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
}

const imgCache = new WeakMap<HTMLImageElement, { src: string; rgb: [number, number, number] | null }>();
function imageTopColour(img: HTMLImageElement): [number, number, number] | null {
  const src = img.currentSrc || img.src;
  const hit = imgCache.get(img);
  if (hit && hit.src === src) return hit.rgb;
  if (!img.complete || !img.naturalWidth) return null;
  let rgb: [number, number, number] | null = null;
  try {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 4;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (x) {
      const w = img.naturalWidth;
      x.drawImage(img, w * 0.2, 0, w * 0.6, img.naturalHeight * 0.08, 0, 0, 16, 4);
      const d = x.getImageData(0, 0, 16, 4).data;
      let r = 0;
      let g = 0;
      let b = 0;
      for (let i = 0; i < d.length; i += 4) (r += d[i]), (g += d[i + 1]), (b += d[i + 2]);
      const n = d.length / 4;
      rgb = [r / n, g / n, b / n];
    }
  } catch {
    rgb = null;
  }
  imgCache.set(img, { src, rgb });
  return rgb;
}

function colourAt(x: number, y: number, edge: "top" | "bottom"): string | null {
  for (const el of document.elementsFromPoint(x, y)) {
    if (edge === "bottom") {
      const b = el.closest<HTMLElement>("[data-edge-bottom]");
      if (b?.dataset.edgeBottom) return b.dataset.edgeBottom;
    }
    const tagged = el.closest<HTMLElement>("[data-edge-color]");
    if (tagged?.dataset.edgeColor) return tagged.dataset.edgeColor;

    if (el instanceof HTMLImageElement) {
      const host = el.closest<HTMLElement>("[data-edge-dim]");
      // photo banners fade to full ink at their bottom (their overlay gradient)
      if (host && edge === "bottom") return toHex(INK[0], INK[1], INK[2]);
      const rgb = host ? imageTopColour(el) : null;
      if (host && rgb) {
        const k = Number(host.dataset.edgeDim) || 0;
        return toHex(rgb[0] + (INK[0] - rgb[0]) * k, rgb[1] + (INK[1] - rgb[1]) * k, rgb[2] + (INK[2] - rgb[2]) * k);
      }
    }

    const bg = parseRgb(getComputedStyle(el).backgroundColor);
    if (bg && bg[3] >= 0.5 && el !== document.documentElement && el !== document.body) return toHex(bg[0], bg[1], bg[2]);
  }
  return null;
}

export default function EdgeColorSync() {
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("ios-safari")) return;
    const top = topRef.current;
    const bottom = bottomRef.current;
    let lastTop = "";
    let lastBottom = "";
    let raf = 0;

    const update = () => {
      raf = 0;
      const x = window.innerWidth / 2;
      // Top bar: content under the status bar. Also the page background (overscroll + fallback).
      const t = colourAt(x, 2, "top");
      if (t && t !== lastTop) {
        lastTop = t;
        if (top) top.style.backgroundColor = t;
        root.style.backgroundColor = t;
        document.body.style.backgroundColor = t;
      }
      // Bottom bar: content at the bottom edge, independently of the top.
      const b = colourAt(x, window.innerHeight - 2, "bottom");
      if (b && b !== lastBottom) {
        lastBottom = b;
        if (bottom) bottom.style.backgroundColor = b;
      }
    };
    // Probing forces style/layout work, so at most ~8x a second while scrolling,
    // plus a trailing probe once scrolling settles.
    let lastRun = 0;
    let trail = 0;
    const schedule = () => {
      clearTimeout(trail);
      trail = window.setTimeout(() => {
        if (!raf) raf = requestAnimationFrame(update);
      }, 140);
      const now = performance.now();
      if (now - lastRun < 120) return;
      lastRun = now;
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // the build animation publishes its live sky colour via data-edge-color
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-edge-color", "data-edge-bottom"] });
    const iv = window.setInterval(schedule, 700);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
      window.clearInterval(iv);
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(trail);
      root.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
    };
  }, []);

  // Thin opaque strips hanging off the top and bottom edges (only 4px on screen, under
  // the status bar / toolbar). Safari re-reads pinned edge elements while scrolling and
  // tints each bar from its own edge, so top and bottom can differ. Shown on mobile
  // Safari only (html.ios-safari .safari-edge in globals.css).
  return (
    <>
      <div ref={topRef} className="safari-edge safari-edge-top" aria-hidden />
      <div ref={bottomRef} className="safari-edge safari-edge-bottom" aria-hidden />
    </>
  );
}
