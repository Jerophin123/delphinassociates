"use client";

import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { process } from "@/data/site";

/* ==========================================================================
   Scroll-scrubbed construction sequence.

   By default the building is drawn procedurally on a <canvas>, so it stays
   crisp at any size and weighs nothing to download.

   When real footage exists, it is scrubbed frame-by-frame instead
   (Apple-style). Generate the frames with:
     node scripts/make-frames.mjs path/to/build.mp4 160
   which writes public/build-sequence/manifest.json. This component looks
   for that manifest and falls back to the canvas drawing when it's absent.
   ========================================================================== */
type FrameManifest = { count: number; desktop: string; mobile: string; pad: number };
const MANIFEST_URL = "/build-sequence/manifest.json";
const frameUrl = (m: FrameManifest, i: number, mobile: boolean) =>
  (mobile ? m.mobile : m.desktop).replace("{i}", String(i + 1).padStart(m.pad, "0"));

// Stage boundaries on the 0..1 scroll progress (match data/site.ts `process`)
const STAGES = [0, 0.12, 0.26, 0.56, 0.7, 0.86, 1.0001];

/* ---------- maths helpers ---------- */
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number, alpha = 1) =>
  `rgba(${Math.round(lerp(a[0], b[0], t))},${Math.round(lerp(a[1], b[1], t))},${Math.round(lerp(a[2], b[2], t))},${alpha})`;
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/* ---------- scene geometry (virtual 1600 x 1000 space) ---------- */
const GY = 800; // ground line
const X0 = 640;
const X1 = 1180;
const FH = 80; // floor-to-floor height
const ST = 12; // slab thickness
const PL = 14; // plinth height
const FLOORS = 7;
const OX = 150; // oblique depth offset
const OY = -60;
const CW = 18; // column width
const colX = (k: number) => X0 + k * ((X1 - X0 - CW) / 4);
const yb = (i: number) => GY - PL - i * FH; // floor bottom
const yt = (i: number) => yb(i) - FH; // floor top
const TOP = yt(FLOORS - 1);
const MAST_X = 470;
const MAST_TOP = 70;

// Palette
const GOLD = "#E7AE30";
const GOLD_LIGHT = "#FBDF68";
const CONCRETE: RGB = [128, 124, 116];
const CONCRETE_SIDE: RGB = [84, 81, 76];
const BRICK: RGB = [74, 58, 46];
const BRICK_SIDE: RGB = [52, 41, 33];
const STONE: RGB = [222, 214, 198];
const STONE_SIDE: RGB = [150, 143, 130];

// Sky per build phase: each phase reads as a different time of day.
// Keys sit mid-phase so a phase holds its look, blending at the boundaries.
type SkyKey = { p: number; top: RGB; mid: RGB; bot: RGB; sun: RGB; sunA: number; city: RGB; cloud: number };
const SKY_KEYS: SkyKey[] = [
  // 01 survey: pre-dawn blue hour
  { p: 0.05, top: [10, 16, 32], mid: [34, 44, 68], bot: [92, 86, 96], sun: [160, 180, 225], sunA: 0.12, city: [26, 30, 40], cloud: 0.35 },
  // 02 foundation: sunrise
  { p: 0.19, top: [30, 40, 72], mid: [118, 96, 110], bot: [232, 146, 84], sun: [255, 170, 90], sunA: 0.7, city: [52, 44, 46], cloud: 0.6 },
  // 03 structure: clear daylight
  { p: 0.41, top: [30, 74, 132], mid: [92, 140, 190], bot: [176, 196, 210], sun: [255, 246, 220], sunA: 0.45, city: [70, 82, 96], cloud: 0.85 },
  // 04 masonry: warm afternoon
  { p: 0.63, top: [36, 70, 118], mid: [118, 136, 156], bot: [214, 182, 136], sun: [255, 220, 150], sunA: 0.5, city: [74, 72, 74], cloud: 0.75 },
  // 05 finishing: golden-hour sunset
  { p: 0.78, top: [40, 34, 70], mid: [150, 76, 70], bot: [240, 136, 60], sun: [255, 150, 70], sunA: 0.75, city: [52, 36, 38], cloud: 0.7 },
  // 06 handover: dusk falling into night
  { p: 0.89, top: [12, 14, 32], mid: [42, 32, 56], bot: [104, 56, 48], sun: [220, 100, 60], sunA: 0.25, city: [22, 20, 28], cloud: 0.35 },
  { p: 0.97, top: [3, 5, 12], mid: [8, 12, 22], bot: [20, 20, 28], sun: [0, 0, 0], sunA: 0, city: [12, 13, 18], cloud: 0.12 },
];
const skyAt = (p: number) => {
  let i = 0;
  while (i < SKY_KEYS.length - 2 && p > SKY_KEYS[i + 1].p) i++;
  const a = SKY_KEYS[i];
  const b = SKY_KEYS[i + 1];
  const k = easeInOut(clamp((p - a.p) / (b.p - a.p)));
  const m = (x: RGB, y: RGB): RGB => [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)];
  return {
    top: m(a.top, b.top),
    mid: m(a.mid, b.mid),
    bot: m(a.bot, b.bot),
    sun: m(a.sun, b.sun),
    sunA: lerp(a.sunA, b.sunA, k),
    city: m(a.city, b.city),
    cloud: lerp(a.cloud, b.cloud, k),
  };
};
const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
const mixRGB = (a: RGB, b: RGB, k: number): RGB => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const lum = (c: RGB) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
const wrap = (v: number, span: number) => ((v % span) + span) % span;

/* ---------- realistic backdrop assets (generated once, lazily) ---------- */
type Cnv = HTMLCanvasElement | OffscreenCanvas;
const makeCanvas = (w: number, h: number): Cnv => {
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  return new OffscreenCanvas(w, h);
};
const ctxOf = (c: Cnv) => c.getContext("2d") as unknown as CanvasRenderingContext2D;

// Horizontal span the backdrop covers, in scene units (wide enough for ultra-wide screens + parallax)
const SKY_X0 = -1700;
const SKY_X1 = 2700;
const SPAN = SKY_X1 - SKY_X0;

type LayerSpec = {
  seed: number;
  res: number; // canvas px per scene unit
  h: number; // canvas height in scene units (ground sits at the bottom)
  minH: number;
  maxH: number;
  minW: number;
  maxW: number;
  gapMin: number;
  gapMax: number;
  floor: number; // floor-to-floor height
  kind: "far" | "mid" | "near";
};
type Beacon = { x: number; y: number; ph: number };
type TvWin = { x: number; y: number; w: number; h: number; ph: number };
type CityLayer = { spec: LayerSpec; base: Cnv; lights: Cnv[]; work: Cnv; beacons: Beacon[]; tv: TvWin[]; key: string };

const LAYER_SPECS: LayerSpec[] = [
  { seed: 11, res: 0.5, h: 430, minH: 150, maxH: 410, minW: 34, maxW: 86, gapMin: 0, gapMax: 10, floor: 8, kind: "far" },
  { seed: 23, res: 0.62, h: 300, minH: 70, maxH: 270, minW: 44, maxW: 96, gapMin: 2, gapMax: 16, floor: 10, kind: "mid" },
  { seed: 37, res: 0.8, h: 170, minH: 34, maxH: 130, minW: 52, maxW: 118, gapMin: 6, gapMax: 26, floor: 13, kind: "near" },
];

function drawPalm(b: CanvasRenderingContext2D, px: number, ground: number, hgt: number, r: number) {
  const lean = (r - 0.5) * 26;
  const cx = px + lean;
  const cy = ground - hgt;
  b.strokeStyle = "#2c2b25";
  b.lineWidth = 3.2;
  b.lineCap = "round";
  b.beginPath();
  b.moveTo(px, ground);
  b.quadraticCurveTo(px + lean * 0.2, ground - hgt * 0.55, cx, cy);
  b.stroke();
  b.strokeStyle = "#26301f";
  b.lineWidth = 2.4;
  for (let k = 0; k < 9; k++) {
    const ang = -Math.PI + (k / 8) * Math.PI + (hash(r * 91 + k) - 0.5) * 0.3;
    const len = 26 + hash(r * 57 + k) * 14;
    const ex = cx + Math.cos(ang) * len;
    const ey = cy + Math.sin(ang) * len * 0.45 + 14;
    b.beginPath();
    b.moveTo(cx, cy);
    b.quadraticCurveTo(cx + Math.cos(ang) * len * 0.6, cy + Math.sin(ang) * len * 0.6 - 6, ex, ey);
    b.stroke();
  }
  b.fillStyle = "#3a2f1e";
  b.beginPath();
  b.arc(cx, cy + 3, 3.2, 0, Math.PI * 2);
  b.fill();
}

function buildLayer(spec: LayerSpec): CityLayer {
  const cw = Math.ceil(SPAN * spec.res);
  const ch = Math.ceil(spec.h * spec.res);
  const base = makeCanvas(cw, ch);
  const lights = [makeCanvas(cw, ch), makeCanvas(cw, ch)];
  const work = makeCanvas(cw, ch);
  const b = ctxOf(base);
  const l = lights.map(ctxOf);
  for (const c of [b, ...l]) c.scale(spec.res, spec.res);
  const beacons: Beacon[] = [];
  const tv: TvWin[] = [];
  const G = spec.h;

  let x = 0;
  let n = 0;
  while (x < SPAN) {
    const R = (k: number) => hash(spec.seed * 1000 + n * 17 + k);
    const w = lerp(spec.minW, spec.maxW, R(1));
    const hgt = lerp(spec.minH, spec.maxH, Math.pow(R(2), 1.5));
    n++;

    if (spec.kind === "near" && R(9) < 0.24) {
      drawPalm(b, x + 10, G, 48 + R(10) * 46, R(11));
      x += 26 + R(12) * 20;
      continue;
    }

    const top = G - hgt;
    const glass = spec.kind !== "near" && R(3) < (spec.kind === "far" ? 0.55 : 0.32);
    const t0 = R(5);
    const tone: RGB = glass
      ? [58 + t0 * 22, 72 + t0 * 22, 90 + t0 * 26]
      : spec.kind === "near"
      ? [120 + t0 * 50, 110 + t0 * 44, 96 + t0 * 36]
      : [100 + t0 * 40, 96 + t0 * 36, 88 + t0 * 30];
    const face = w * 0.82;

    const drawBlock = (bx: number, by: number, bw: number, bh: number) => {
      const body = b.createLinearGradient(0, by, 0, G);
      body.addColorStop(0, rgb(mixRGB(tone, [255, 255, 255], 0.12)));
      body.addColorStop(1, rgb(mixRGB(tone, [0, 0, 0], 0.32)));
      b.fillStyle = body;
      b.fillRect(bx, by, bw, bh);
      b.fillStyle = "rgba(0,0,0,0.3)"; // side face in shade
      b.fillRect(bx + bw * 0.82, by, bw * 0.18, bh);
      b.fillStyle = "rgba(255,255,255,0.12)"; // lit arris
      b.fillRect(bx, by, 1.1, bh);
      b.fillStyle = "rgba(255,255,255,0.16)"; // parapet / coping
      b.fillRect(bx, by, bw, 1.4);
    };

    // Setback crown on some far towers
    const crown = spec.kind === "far" && glass && R(7) < 0.45;
    const crownH = crown ? 14 + R(13) * 26 : 0;
    drawBlock(x, top, w, hgt);
    if (crown) drawBlock(x + w * 0.18, top - crownH, w * 0.6, crownH);

    // Facade texture
    const fl = spec.floor;
    if (glass) {
      b.fillStyle = "rgba(255,255,255,0.07)";
      for (let mx = x + 4; mx < x + face; mx += 5) b.fillRect(mx, top, 0.7, hgt);
      b.fillStyle = "rgba(0,0,0,0.18)";
      for (let fy = top + fl; fy < G; fy += fl) b.fillRect(x, fy, w, 0.8);
      const rf = b.createLinearGradient(x, top, x + face, top + hgt * 0.6);
      rf.addColorStop(0, "rgba(255,255,255,0)");
      rf.addColorStop(0.42, "rgba(255,255,255,0.13)");
      rf.addColorStop(0.5, "rgba(255,255,255,0)");
      b.fillStyle = rf;
      b.fillRect(x, top, face, hgt);
    }

    // Window grid (day glass on concrete blocks; night lights on all)
    const cols = Math.max(2, Math.floor((face - 4) / (glass ? 5 : fl * 0.95)));
    const cwid = (face - 4) / cols;
    for (let fy = top + fl * 0.45, row = 0; fy < G - fl * 0.9; fy += fl, row++) {
      if (!glass) {
        b.fillStyle = "rgba(0,0,0,0.14)";
        b.fillRect(x, fy + fl * 0.8, w, 0.9);
        if (spec.kind === "near" && row % 2 === 0) {
          b.fillStyle = "rgba(255,255,255,0.1)"; // balcony ledges
          b.fillRect(x + 2, fy + fl * 0.72, face - 2, 1.2);
        }
      }
      for (let c = 0; c < cols; c++) {
        const wx = x + 2 + c * cwid + cwid * (glass ? 0.12 : 0.2);
        const ww = cwid * (glass ? 0.76 : 0.6);
        const wh = fl * (glass ? 0.6 : 0.5);
        if (!glass) {
          b.fillStyle = "rgba(16,22,30,0.6)";
          b.fillRect(wx, fy, ww, wh);
          b.fillStyle = "rgba(190,210,230,0.1)";
          b.fillRect(wx, fy, ww, wh * 0.35);
        }
        const r = hash(spec.seed * 7919 + n * 131 + row * 29 + c * 7);
        if (r < 0.36) continue; // unoccupied / curtains closed
        const bucket = r < 0.68 ? 0 : 1;
        const hue = hash(r * 977);
        const col = hue > 0.82 ? "214,228,255" : hue > 0.62 ? "255,240,214" : "255,206,128";
        const lc = l[bucket];
        lc.fillStyle = `rgba(${col},${0.55 + 0.45 * hash(r * 313)})`;
        lc.fillRect(wx, fy, ww, wh);
        lc.fillStyle = `rgba(${col},0.16)`;
        lc.fillRect(wx - 1, fy - 1, ww + 2, wh + 2);
        if (spec.kind !== "far" && hue > 0.975) tv.push({ x: SKY_X0 + wx, y: GY - (G - fy), w: ww, h: wh, ph: r * 40 });
      }
    }

    // Rooftop: water tanks, stair rooms, masts with aviation beacons
    const roofY = top - crownH;
    if (!glass) {
      const tanks = 1 + Math.floor(R(14) * 3);
      for (let k = 0; k < tanks; k++) {
        const tx = x + 4 + k * 10 + R(15 + k) * 4;
        if (tx > x + face - 8) break;
        b.fillStyle = "#17191c";
        b.fillRect(tx, top - 9, 7, 9);
        b.fillStyle = "#2b2f34";
        b.beginPath();
        b.ellipse(tx + 3.5, top - 9, 3.5, 1.3, 0, 0, Math.PI * 2);
        b.fill();
      }
      if (R(16) < 0.6) {
        b.fillStyle = rgb(mixRGB(tone, [0, 0, 0], 0.25));
        b.fillRect(x + face - 16, top - 11, 13, 11);
      }
    }
    if ((spec.kind === "far" && R(6) < 0.4) || (spec.kind === "mid" && R(6) < 0.18)) {
      const ax = x + w * (crown ? 0.48 : 0.4);
      const ah = 22 + R(17) * 48;
      b.strokeStyle = "rgba(40,44,50,0.9)";
      b.lineWidth = 1.4;
      b.beginPath();
      b.moveTo(ax, roofY);
      b.lineTo(ax, roofY - ah);
      b.stroke();
      beacons.push({ x: SKY_X0 + ax, y: GY - (G - (roofY - ah)), ph: R(18) * 6 });
    }

    x += w + lerp(spec.gapMin, spec.gapMax, R(4));
  }
  return { spec, base, lights, work, beacons, tv, key: "" };
}

type Assets = { layers: CityLayer[]; grain: Cnv; soil: Cnv; moon: Cnv };
let ASSETS: Assets | null = null;
const patternCache = new WeakMap<CanvasRenderingContext2D, { grain: CanvasPattern | null; soil: CanvasPattern | null }>();

function noiseTile(size: number, fn: (i: number) => [number, number, number, number]): Cnv {
  const c = makeCanvas(size, size);
  const x = ctxOf(c);
  const img = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const [r, g, b, a] = fn(i);
    img.data[i * 4] = r;
    img.data[i * 4 + 1] = g;
    img.data[i * 4 + 2] = b;
    img.data[i * 4 + 3] = a;
  }
  x.putImageData(img, 0, 0);
  return c;
}

function getAssets(): Assets {
  if (ASSETS) return ASSETS;
  const layers = LAYER_SPECS.map(buildLayer);
  // film grain
  const grain = noiseTile(128, (i) => {
    const v = Math.floor(hash(i * 1.37 + 0.5) * 255);
    return [v, v, v, 255];
  });
  // soil: speckled earth with grit
  const soil = noiseTile(192, (i) => {
    const r = hash(i * 0.731 + 7.1);
    if (r > 0.985) return [92, 76, 58, 200];
    if (r > 0.94) return [64, 52, 40, 150];
    if (r < 0.06) return [6, 5, 4, 170];
    return [40, 32, 24, Math.floor(hash(i * 2.13) * 60)];
  });
  const sx = ctxOf(soil);
  for (let k = 0; k < 26; k++) {
    sx.fillStyle = `rgba(${70 + hash(k + 40) * 40},${58 + hash(k + 41) * 30},${44 + hash(k + 42) * 24},0.55)`;
    sx.beginPath();
    sx.ellipse(hash(k + 1) * 192, hash(k + 2) * 192, 1 + hash(k + 3) * 2.4, 0.8 + hash(k + 4) * 1.6, hash(k + 5) * 3, 0, Math.PI * 2);
    sx.fill();
  }
  // moon
  const moon = makeCanvas(128, 128);
  const m = ctxOf(moon);
  const md = m.createRadialGradient(56, 56, 4, 64, 64, 40);
  md.addColorStop(0, "#F7F4EA");
  md.addColorStop(1, "#D9D4C4");
  m.fillStyle = md;
  m.beginPath();
  m.arc(64, 64, 40, 0, Math.PI * 2);
  m.fill();
  m.fillStyle = "rgba(120,118,110,0.18)";
  for (const [cx, cy, r] of [
    [52, 52, 11],
    [74, 60, 8],
    [62, 80, 9],
    [80, 44, 5],
    [46, 72, 5],
  ])
    m.beginPath(), m.arc(cx, cy, r, 0, Math.PI * 2), m.fill();
  ASSETS = { layers, grain, soil, moon };
  return ASSETS;
}

function patterns(ctx: CanvasRenderingContext2D, a: Assets) {
  let p = patternCache.get(ctx);
  if (!p) {
    p = { grain: ctx.createPattern(a.grain as CanvasImageSource, "repeat"), soil: ctx.createPattern(a.soil as CanvasImageSource, "repeat") };
    patternCache.set(ctx, p);
  }
  return p;
}

/* ---------- clouds: lit cumulus sprites, tinted per phase and cached ---------- */
const CLOUD_DEFS = Array.from({ length: 10 }, (_, i) => ({
  x: hash(i + 300) * SPAN,
  y: 30 + hash(i + 400) * 330,
  w: 280 + hash(i + 500) * 420,
  speed: 3 + hash(i + 600) * 7,
  seed: i + 1,
}));
const cloudCache = new Map<string, Cnv>();
// Re-tinting while scrolling used to rebuild several sprites in one frame (a hitch).
// Now at most CLOUD_BUDGET are built per frame; others reuse their last sprite.
const CLOUD_BUDGET = 1;
let cloudBudget = CLOUD_BUDGET;
const lastCloud = new Map<number, Cnv>();
function cloudSprite(seed: number, lit: RGB, shade: RGB): Cnv {
  const q = (c: RGB) => c.map((v) => Math.round(v / 18) * 18).join(",");
  const key = `${seed}|${q(lit)}|${q(shade)}`;
  const hit = cloudCache.get(key);
  if (hit) {
    lastCloud.set(seed, hit);
    return hit;
  }
  const prev = lastCloud.get(seed);
  if (prev && cloudBudget <= 0) return prev;
  cloudBudget--;
  if (cloudCache.size > 160) cloudCache.clear();
  const W = 360;
  const H = 150;
  const c = makeCanvas(W, H);
  const x = ctxOf(c);
  const puffs = Array.from({ length: 44 }, (_, k) => {
    const u = hash(seed * 97 + k);
    const px = 36 + u * (W - 72);
    const edge = 1 - Math.abs(px - W / 2) / (W / 2);
    const r = (10 + hash(seed * 13 + k * 3) * 22) * (0.55 + edge);
    const py = H * 0.7 - hash(seed * 53 + k * 7) * r * 1.3 * edge - r * 0.25;
    return { px, py, r };
  });
  for (const pf of puffs) {
    const g = x.createRadialGradient(pf.px, pf.py, 0, pf.px, pf.py, pf.r);
    g.addColorStop(0, rgb(shade, 1));
    g.addColorStop(0.6, rgb(shade, 0.85));
    g.addColorStop(0.85, rgb(shade, 0.35));
    g.addColorStop(1, rgb(shade, 0));
    x.fillStyle = g;
    x.fillRect(pf.px - pf.r, pf.py - pf.r, pf.r * 2, pf.r * 2);
  }
  x.globalCompositeOperation = "source-atop";
  for (const pf of puffs) {
    const cy = pf.py - pf.r * 0.4;
    const g = x.createRadialGradient(pf.px, cy, 0, pf.px, cy, pf.r);
    g.addColorStop(0, rgb(lit, 0.95));
    g.addColorStop(1, rgb(lit, 0));
    x.fillStyle = g;
    x.fillRect(pf.px - pf.r, cy - pf.r, pf.r * 2, pf.r * 2);
  }
  x.globalCompositeOperation = "destination-out";
  const fb = x.createLinearGradient(0, H * 0.6, 0, H * 0.82);
  fb.addColorStop(0, "rgba(0,0,0,0)");
  fb.addColorStop(1, "rgba(0,0,0,1)");
  x.fillStyle = fb;
  x.fillRect(0, H * 0.6, W, H * 0.4);
  cloudCache.set(key, c);
  lastCloud.set(seed, c);
  return c;
}

/* ---------- moving life: traffic, birds, a plane ---------- */
// roundRect is missing on older Safari: fall back to a plain rectangle there
const roundRect = (c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) =>
  typeof c.roundRect === "function" ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h);
const CARS = Array.from({ length: 34 }, (_, i) => ({
  x0: hash(i + 700) * SPAN,
  dir: hash(i + 710) > 0.5 ? 1 : -1,
  speed: 55 + hash(i + 720) * 70,
  len: 18 + hash(i + 730) * 10,
  paint: [
    [196, 196, 200],
    [40, 44, 52],
    [150, 30, 32],
    [230, 230, 226],
    [70, 90, 120],
    [120, 112, 100],
  ][Math.floor(hash(i + 740) * 6)] as RGB,
  bus: hash(i + 750) > 0.9,
}));

function drawCityLayer(
  ctx: CanvasRenderingContext2D,
  L: CityLayer,
  dx: number,
  haze: RGB,
  hazeA: number,
  dark: number,
  lightsOn: number,
  lightA: number,
  sun: { x: number; y: number; c: RGB; a: number },
) {
  const { spec, work } = L;
  // The composite depends only on the scroll position: rebuild it only when that moves
  // The composite only depends on lighting; the parallax offset (dx) is applied when it is
  // drawn. Coarse steps keep it from rebuilding on every scroll frame (that was the main
  // cost while scrolling: three wide layers recomposited each frame).
  const key = [Math.round(lum(haze) / 3), Math.round(lightsOn * 40), Math.round(sun.x / 40), Math.round(sun.a * 40), Math.round(dark * 40)].join("|");
  if (key === L.key) {
    ctx.drawImage(work as CanvasImageSource, SKY_X0 + dx, GY - spec.h, work.width / spec.res, work.height / spec.res);
    return;
  }
  L.key = key;
  const w = ctxOf(work);
  w.globalCompositeOperation = "source-over";
  w.globalAlpha = 1;
  w.clearRect(0, 0, work.width, work.height);
  w.drawImage(L.base as CanvasImageSource, 0, 0);
  w.globalCompositeOperation = "source-atop";
  const hz = w.createLinearGradient(0, 0, 0, work.height);
  hz.addColorStop(0, rgb(haze, hazeA * 0.85));
  hz.addColorStop(1, rgb(haze, Math.min(1, hazeA * 1.2)));
  w.fillStyle = hz;
  w.fillRect(0, 0, work.width, work.height);
  if (dark > 0.01) {
    w.fillStyle = `rgba(3,5,9,${dark})`;
    w.fillRect(0, 0, work.width, work.height);
  }
  if (sun.a > 0.01) {
    const sx = (sun.x - SKY_X0) * spec.res;
    const sy = (sun.y - (GY - spec.h)) * spec.res;
    const rg = w.createRadialGradient(sx, sy, 0, sx, sy, 1000 * spec.res);
    rg.addColorStop(0, rgb(sun.c, sun.a * 0.5));
    rg.addColorStop(1, rgb(sun.c, 0));
    w.fillStyle = rg;
    w.fillRect(0, 0, work.width, work.height);
  }
  w.globalCompositeOperation = "source-over";
  L.lights.forEach((lc, i) => {
    const a = clamp((lightsOn - i * 0.3) / 0.3) * lightA;
    if (a <= 0) return;
    w.globalAlpha = a;
    w.drawImage(lc as CanvasImageSource, 0, 0);
  });
  w.globalAlpha = 1;
  ctx.drawImage(work as CanvasImageSource, SKY_X0 + dx, GY - spec.h, work.width / spec.res, work.height / spec.res);
}

function drawSoil(ctx: CanvasRenderingContext2D, pat: CanvasPattern | null, x: number, y: number, w: number, h: number, a: number) {
  ctx.save();
  ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, y, 0, y + 240);
  g.addColorStop(0, "#2A2019");
  g.addColorStop(0.18, "#221A13");
  g.addColorStop(0.5, "#18120D");
  g.addColorStop(1, "#0D0A08");
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(x, y, w, h);
  }
  // soft strata bands
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 3;
  for (const [d, amp] of [
    [34, 3],
    [78, 5],
    [130, 4],
  ]) {
    ctx.beginPath();
    for (let xx = x; xx <= x + w; xx += 40) {
      const yy = y + d + Math.sin(xx * 0.011 + d) * amp + Math.sin(xx * 0.037) * 1.5;
      if (xx === x) ctx.moveTo(xx, yy);
      else ctx.lineTo(xx, yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, t: number, font: string, mobile: boolean) {
  cloudBudget = CLOUD_BUDGET;
  const night = easeInOut(seg(p, 0.86, 0.97));

  /* ---------- fit the scene into the viewport ---------- */
  const content = { x: 360, y: -20, w: 1020, h: 960 };
  const region = mobile
    ? { x: 0, y: H * 0.13, w: W, h: H * 0.56 }
    : { x: W * 0.36, y: H * 0.1, w: W * 0.62, h: H * 0.78 };
  const s = Math.min(region.w / content.w, region.h / content.h);
  const tx = region.x + region.w / 2 - (content.x + content.w / 2) * s;
  const ty = region.y + region.h / 2 - (content.y + content.h / 2) * s;
  const groundScreen = ty + GY * s;

  /* ---------- sky (changes with each build phase) ---------- */
  const assets = getAssets();
  const sk = skyAt(p);
  const skyLum = lum(sk.bot);
  const lightsOn = clamp(1 - skyLum / 115); // share of the city's lights switched on
  const dark = clamp(1 - skyLum / 150) * 0.82; // how unlit surfaces darken
  const daylight = clamp(sk.sunA * 2.2) * (1 - lightsOn);

  const sky = ctx.createLinearGradient(0, 0, 0, groundScreen);
  sky.addColorStop(0, rgb(sk.top));
  sky.addColorStop(0.42, rgb(mixRGB(sk.top, sk.mid, 0.6)));
  sky.addColorStop(0.78, rgb(sk.mid));
  sky.addColorStop(0.95, rgb(sk.bot));
  sky.addColorStop(1, rgb(mixRGB(sk.bot, [255, 255, 255], 0.08)));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Colour at the canvas's top edge, read by mobile Safari's bar tint (no GPU readback)
  SCENE_EDGE.top = sk.top;

  // Stars: out at night, fading away during the pre-dawn survey.
  // The field is rendered once per size and blitted; only the brightest few twinkle live.
  const starA = Math.max(night, clamp((0.1 - p) / 0.1) * 0.55);
  if (starA > 0.01) {
    ctx.globalAlpha = starA * 0.8;
    ctx.drawImage(starField(W, groundScreen) as CanvasImageSource, 0, 0, W, Math.ceil(groundScreen));
    ctx.globalAlpha = 1;
    for (let i = 0; i < 260; i++) {
      if (hash(i + 2900) <= 0.94) continue;
      const fy = hash(i + 1900);
      const tw = 0.5 + 0.5 * Math.sin(t * (1.2 + hash(i + 3900) * 3.5) + i);
      ctx.fillStyle = `rgba(246,245,240,${starA * tw * (1 - fy * 0.65)})`;
      ctx.beginPath();
      ctx.arc(hash(i + 900) * W, fy * groundScreen * 0.8, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(tx, ty);
  ctx.scale(s, s);

  // Moon over the finished building
  if (night > 0.01) {
    const mx = 470;
    const my = 130 + (1 - night) * 60;
    const halo = ctx.createRadialGradient(mx, my, 10, mx, my, 220);
    halo.addColorStop(0, `rgba(220,228,255,${0.2 * night})`);
    halo.addColorStop(1, "rgba(220,228,255,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(mx - 220, my - 220, 440, 440);
    ctx.globalAlpha = night;
    ctx.drawImage(assets.moon as CanvasImageSource, mx - 32, my - 32, 64, 64);
    ctx.globalAlpha = 1;
  }

  // The sun arcs across the sky over the build: rising left, setting right
  const arc = clamp((p - 0.02) / 0.86);
  const sunX = lerp(380, 1460, arc);
  const sunY = GY - 10 - Math.sin(Math.PI * arc) * 640;
  if (sk.sunA > 0.01) {
    // warm scattering band along the horizon, strongest under the sun
    ctx.save();
    ctx.translate(sunX, GY);
    ctx.scale(1, 0.32);
    const band = ctx.createRadialGradient(0, 0, 0, 0, 0, 1300);
    for (let k = 0; k <= 8; k++) {
      const d = k / 8;
      band.addColorStop(d, rgb(sk.sun, sk.sunA * 0.6 * Math.pow(1 - d, 2)));
    }
    ctx.fillStyle = band;
    ctx.fillRect(-1300, -1300, 2600, 2600);
    ctx.restore();
    // atmospheric bloom
    const bloom = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 620);
    for (let k = 0; k <= 10; k++) {
      const d = k / 10;
      bloom.addColorStop(d, rgb(sk.sun, sk.sunA * 0.75 * Math.exp(-d * d * 9) * (1 - d)));
    }
    ctx.fillStyle = bloom;
    ctx.fillRect(sunX - 620, sunY - 620, 1240, 1240);
    // disc: white-hot core, flattened and reddened near the horizon
    const low = clamp((sunY - (GY - 260)) / 260);
    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.scale(1, 1 - low * 0.12);
    const disc = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
    disc.addColorStop(0, rgb(mixRGB([255, 252, 240], sk.sun, low * 0.6), Math.min(1, sk.sunA * 2)));
    disc.addColorStop(0.55, rgb(mixRGB([255, 246, 220], sk.sun, 0.4 + low * 0.5), Math.min(1, sk.sunA * 1.8)));
    disc.addColorStop(1, rgb(sk.sun, 0));
    ctx.fillStyle = disc;
    ctx.fillRect(-30, -30, 60, 60);
    ctx.restore();
  }

  // Cumulus clouds: lit tops, shaded undersides, drifting on the wind
  if (sk.cloud > 0.01) {
    // Cloud tint follows the sky in 24 steps across the build, not continuously: each step
    // re-renders the sprites once (spread over frames) instead of on every scroll frame.
    const sq = skyAt(Math.round(p * 24) / 24);
    const bright = clamp(lum(sq.mid) / 95);
    const lit = mixRGB(mixRGB(sq.mid, [255, 255, 255], 0.18), mixRGB(sq.sun, [255, 255, 255], 0.5), bright);
    const shade = mixRGB(mixRGB(sq.top, sq.mid, 0.5), mixRGB(sq.mid, [150, 156, 170], 0.45), bright * 0.8);
    for (const c of CLOUD_DEFS) {
      const cx = SKY_X0 + wrap(c.x + c.speed * t + p * 160, SPAN);
      const spr = cloudSprite(c.seed, lit, shade);
      const ch = (c.w * 150) / 360;
      ctx.globalAlpha = sk.cloud * (0.55 + 0.45 * (1 - c.y / 360));
      ctx.drawImage(spr as CanvasImageSource, cx - c.w / 2, c.y - ch * 0.6, c.w, ch);
    }
    ctx.globalAlpha = 1;
  }

  // A plane crossing high up: contrail by day, strobes by night
  {
    const px = SKY_X0 + wrap(300 + t * 34, SPAN + 800) - 400;
    const py = 90 + (px - SKY_X0) * 0.02;
    if (daylight > 0.05) {
      const trail = ctx.createLinearGradient(px - 520, py - 10, px, py);
      trail.addColorStop(0, "rgba(255,255,255,0)");
      trail.addColorStop(1, `rgba(255,255,255,${0.35 * daylight})`);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px - 520, py - 10.4);
      ctx.lineTo(px - 6, py);
      ctx.stroke();
      ctx.fillStyle = `rgba(60,64,72,${0.7 * daylight})`;
      ctx.fillRect(px - 6, py - 1, 9, 2);
    }
    const strobe = (t * 1.1) % 1 < 0.08 ? 1 : 0;
    if (lightsOn > 0.2) {
      ctx.fillStyle = `rgba(255,255,255,${strobe * lightsOn})`;
      ctx.fillRect(px - 1, py - 1, 2.4, 2.4);
      ctx.fillStyle = `rgba(255,60,50,${0.7 * lightsOn})`;
      ctx.fillRect(px - 6, py, 1.6, 1.6);
    }
  }

  // Birds wheeling across the daytime sky
  if (daylight > 0.05) {
    ctx.strokeStyle = `rgba(24,24,28,${0.65 * daylight})`;
    ctx.lineWidth = 1.6;
    ctx.lineCap = "round";
    for (let fl = 0; fl < 2; fl++) {
      const fx = SKY_X0 + wrap(fl * 1900 + t * (26 + fl * 9), SPAN + 400) - 200;
      const fy = 250 + fl * 90 + Math.sin(t * 0.4 + fl) * 30;
      for (let i = 0; i < 7; i++) {
        const bx = fx - (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 14 - Math.ceil(i / 2) * 16;
        const by = fy + Math.ceil(i / 2) * 9 + Math.sin(t * 2 + i) * 3;
        const flap = Math.sin(t * 9 + i * 1.7) * 4;
        ctx.beginPath();
        ctx.moveTo(bx - 6, by - flap);
        ctx.quadraticCurveTo(bx - 3, by - 2, bx, by);
        ctx.quadraticCurveTo(bx + 3, by - 2, bx + 6, by - flap);
        ctx.stroke();
      }
    }
  }

  // Gold halo behind the building that grows as it completes
  const halo = ctx.createRadialGradient(930, 520, 0, 930, 520, 620);
  halo.addColorStop(0, `rgba(231,174,48,${0.05 + 0.14 * night})`);
  halo.addColorStop(1, "rgba(231,174,48,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(200, -200, 1500, 1100);

  // Blueprint grid: only while the job is still on paper
  const gridA = 0.08 * (1 - seg(p, 0.12, 0.4));
  if (gridA > 0.002) {
    ctx.strokeStyle = `rgba(231,174,48,${gridA})`;
    ctx.lineWidth = 1 / s;
    ctx.beginPath();
    for (let x = -1600; x <= 3200; x += 40) {
      ctx.moveTo(x, -600);
      ctx.lineTo(x, GY);
    }
    for (let y = GY; y >= -600; y -= 40) {
      ctx.moveTo(-1600, y);
      ctx.lineTo(3200, y);
    }
    ctx.stroke();
  }

  /* ---------- the city, in three depths of atmosphere ---------- */
  const sunLight = { x: sunX, y: sunY, c: sk.sun, a: sk.sunA };
  const [far, mid, near] = assets.layers;
  const fog = (alpha: number, height: number) => {
    const g = ctx.createLinearGradient(0, GY - height, 0, GY);
    g.addColorStop(0, rgb(sk.bot, 0));
    g.addColorStop(1, rgb(sk.bot, alpha));
    ctx.fillStyle = g;
    ctx.fillRect(SKY_X0, GY - height, SPAN, height);
  };
  const morning = 0.42 * (1 - seg(p, 0.2, 0.45)) + 0.12;

  const dxFar = -20 * p;
  drawCityLayer(ctx, far, dxFar, mixRGB(sk.bot, sk.mid, 0.35), 0.74, dark * 0.55, lightsOn, 0.5, sunLight);
  fog(morning, 160);

  const dxMid = -45 * p;
  drawCityLayer(ctx, mid, dxMid, mixRGB(sk.bot, sk.city, 0.45), 0.5, dark * 0.8, lightsOn, 0.75, sunLight);
  fog(morning * 0.7, 90);

  // aviation beacons on the masts
  for (const [L, dx] of [
    [far, dxFar],
    [mid, dxMid],
  ] as const) {
    for (const bc of L.beacons) {
      const on = Math.max(0, Math.sin(t * 2.2 + bc.ph));
      const a = on * (0.25 + 0.75 * lightsOn);
      if (a < 0.02) continue;
      const g = ctx.createRadialGradient(bc.x + dx, bc.y, 0, bc.x + dx, bc.y, 12);
      g.addColorStop(0, `rgba(255,70,50,${a})`);
      g.addColorStop(1, "rgba(255,70,50,0)");
      ctx.fillStyle = g;
      ctx.fillRect(bc.x + dx - 12, bc.y - 12, 24, 24);
    }
  }

  const dxNear = -75 * p;
  drawCityLayer(ctx, near, dxNear, mixRGB(sk.city, sk.bot, 0.3), 0.3, dark, lightsOn, 1, sunLight);
  // flickering TV screens in a few windows
  if (lightsOn > 0.3) {
    for (const [L, dx] of [
      [mid, dxMid],
      [near, dxNear],
    ] as const) {
      for (const w of L.tv) {
        const a = lightsOn * (0.3 + 0.5 * Math.abs(Math.sin(t * 6 + w.ph) * Math.sin(t * 2.7 + w.ph * 2)));
        ctx.fillStyle = `rgba(150,180,255,${a})`;
        ctx.fillRect(w.x + dx, w.y, w.w, w.h);
      }
    }
  }

  // Traffic on the street behind the site
  for (const c of CARS) {
    const cx = SKY_X0 + wrap(c.x0 + c.dir * c.speed * t, SPAN);
    const len = c.bus ? 46 : c.len;
    const hgt = c.bus ? 13 : 7;
    const y = GY - hgt - 1;
    const paint = mixRGB(c.paint, [8, 10, 14], dark * 0.85);
    ctx.fillStyle = rgb(paint);
    ctx.beginPath();
    roundRect(ctx, cx, y, len, hgt, 2.5);
    ctx.fill();
    if (!c.bus) {
      ctx.beginPath();
      roundRect(ctx, cx + len * 0.25, y - 4.5, len * 0.48, 5, 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(150,180,210,${0.35 * (1 - dark)})`;
    if (c.bus) ctx.fillRect(cx + 3, y + 2, len - 6, 4);
    else ctx.fillRect(cx + len * 0.3, y - 3.5, len * 0.38, 3);
    ctx.fillStyle = "#0b0b0c";
    ctx.fillRect(cx + 3, GY - 2.5, 4, 2.5);
    ctx.fillRect(cx + len - 7, GY - 2.5, 4, 2.5);
    // head & tail lights
    const front = c.dir > 0 ? cx + len : cx;
    const back = c.dir > 0 ? cx : cx + len;
    const la = 0.25 + 0.75 * lightsOn;
    ctx.fillStyle = `rgba(255,246,214,${la})`;
    ctx.fillRect(front - (c.dir > 0 ? 2 : 0), y + 2, 2, 2);
    ctx.fillStyle = `rgba(255,40,30,${la})`;
    ctx.fillRect(back - (c.dir > 0 ? 0 : 2), y + 2, 2, 2);
    if (lightsOn > 0.2) {
      const beam = ctx.createLinearGradient(front, 0, front + c.dir * 60, 0);
      beam.addColorStop(0, `rgba(255,240,200,${0.35 * lightsOn})`);
      beam.addColorStop(1, "rgba(255,240,200,0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(front, y + 2);
      ctx.lineTo(front + c.dir * 60, y - 4);
      ctx.lineTo(front + c.dir * 60, GY);
      ctx.lineTo(front, y + 5);
      ctx.fill();
    }
  }

  /* ---------- ground & soil (cutaway) ---------- */
  drawSoil(ctx, patterns(ctx, assets).soil, SKY_X0, GY, SPAN, 600, 1);
  // road surface + kerb
  ctx.fillStyle = mix([46, 44, 42], [16, 16, 18], dark);
  ctx.fillRect(SKY_X0, GY, SPAN, 5);
  ctx.fillStyle = `rgba(255,255,255,${0.05 + 0.08 * (1 - dark)})`;
  ctx.fillRect(SKY_X0, GY, SPAN, 1);

  // Excavation pit
  const dig = easeOut(seg(p, 0.06, 0.15));
  const backfill = seg(p, 0.22, 0.28);
  if (dig > 0) {
    const pit = ctx.createLinearGradient(0, GY, 0, GY + 115);
    pit.addColorStop(0, `rgba(10,8,6,${0.92 * (1 - backfill * 0.7)})`);
    pit.addColorStop(1, `rgba(3,2,2,${0.96 * (1 - backfill * 0.7)})`);
    ctx.fillStyle = pit;
    ctx.fillRect(X0 - 40, GY, X1 - X0 + 80, 115 * dig);
    ctx.strokeStyle = `rgba(231,174,48,${0.35 * (1 - backfill)})`;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(X0 - 40, GY, X1 - X0 + 80, 115 * dig);
    ctx.setLineDash([]);
  }

  // Ground line
  ctx.strokeStyle = "rgba(231,174,48,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-1600, GY + 5);
  ctx.lineTo(3200, GY + 5);
  ctx.stroke();

  /* ---------- stage 1: survey ---------- */
  const ghost = seg(p, 0, 0.07) * (1 - seg(p, 0.42, 0.72));
  if (ghost > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(231,174,48,${0.55 * ghost})`;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 18;
    ctx.beginPath();
    // front face
    ctx.rect(X0, TOP - 20, X1 - X0, GY - TOP + 20);
    // floor lines
    for (let i = 0; i < FLOORS; i++) {
      ctx.moveTo(X0, yt(i));
      ctx.lineTo(X1, yt(i));
    }
    // side face
    ctx.moveTo(X1, TOP - 20);
    ctx.lineTo(X1 + OX, TOP - 20 + OY);
    ctx.lineTo(X1 + OX, GY + OY);
    ctx.lineTo(X1, GY);
    // roof gable
    ctx.moveTo(X0 - 30, TOP - 20);
    ctx.lineTo((X0 + X1) / 2, TOP - 140);
    ctx.lineTo(X1 + 30, TOP - 20);
    ctx.stroke();
    ctx.setLineDash([]);

    // Dimension lines
    ctx.strokeStyle = `rgba(231,174,48,${0.8 * ghost})`;
    ctx.fillStyle = `rgba(247,205,76,${0.9 * ghost})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(X0, GY + 150);
    ctx.lineTo(X1, GY + 150);
    ctx.moveTo(X0, GY + 140);
    ctx.lineTo(X0, GY + 160);
    ctx.moveTo(X1, GY + 140);
    ctx.lineTo(X1, GY + 160);
    ctx.moveTo(X0 - 70, GY);
    ctx.lineTo(X0 - 70, TOP - 20);
    ctx.moveTo(X0 - 80, GY);
    ctx.lineTo(X0 - 60, GY);
    ctx.moveTo(X0 - 80, TOP - 20);
    ctx.lineTo(X0 - 60, TOP - 20);
    ctx.stroke();
    ctx.font = `600 18px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText("21.60 M", (X0 + X1) / 2, GY + 140);
    ctx.save();
    ctx.translate(X0 - 82, (GY + TOP) / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("G + 6  ·  23.00 M", 0, 0);
    ctx.restore();
    ctx.restore();
  }

  // Survey pegs & tripod
  const pegs = seg(p, 0.02, 0.1) * (1 - seg(p, 0.2, 0.26));
  if (pegs > 0) {
    const pts = [X0, (X0 + X1) / 2, X1, X1 + OX * 0.6];
    pts.forEach((px, i) => {
      const a = clamp(pegs * 4 - i);
      if (a <= 0) return;
      ctx.strokeStyle = `rgba(251,223,104,${a})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, GY);
      ctx.lineTo(px, GY - 34 * a);
      ctx.stroke();
      ctx.fillStyle = `rgba(231,174,48,${a})`;
      ctx.beginPath();
      ctx.moveTo(px, GY - 34 * a);
      ctx.lineTo(px + 16, GY - 28 * a);
      ctx.lineTo(px, GY - 22 * a);
      ctx.fill();
    });
    // tripod theodolite
    const tx2 = 1400;
    ctx.strokeStyle = `rgba(231,174,48,${pegs})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx2 - 22, GY);
    ctx.lineTo(tx2, GY - 60);
    ctx.lineTo(tx2 + 22, GY);
    ctx.moveTo(tx2, GY);
    ctx.lineTo(tx2, GY - 60);
    ctx.stroke();
    ctx.fillStyle = `rgba(231,174,48,${pegs})`;
    ctx.fillRect(tx2 - 12, GY - 78, 24, 18);
    // laser sweep
    ctx.strokeStyle = `rgba(255,90,60,${0.6 * pegs})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx2, GY - 70);
    const target = lerp(X0, X1, 0.5 + 0.5 * Math.sin(t * 1.2));
    ctx.lineTo(target, GY - 6);
    ctx.stroke();
  }

  /* ---------- stage 2: foundation ---------- */
  const fp = seg(p, 0.12, 0.22);
  for (let k = 0; k < 5; k++) {
    const f = easeOut(seg(fp, k * 0.12, k * 0.12 + 0.4));
    if (f <= 0) continue;
    const cx = colX(k) + CW / 2;
    ctx.fillStyle = mix(CONCRETE, CONCRETE, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - 50, GY + 100 - 100 * f, 100, 100 * f);
    ctx.clip();
    ctx.beginPath();
    ctx.moveTo(cx - 42, GY + 100);
    ctx.lineTo(cx + 42, GY + 100);
    ctx.lineTo(cx + 42, GY + 84);
    ctx.lineTo(cx + 16, GY + 66);
    ctx.lineTo(cx - 16, GY + 66);
    ctx.lineTo(cx - 42, GY + 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(cx - CW / 2, GY, CW, 70);
    ctx.restore();
  }
  // Once the building is finished, backfill over the footings so the
  // completed scene reads as a building standing on the ground.
  const bury = easeInOut(seg(p, 0.6, 0.8));
  if (bury > 0) {
    drawSoil(ctx, patterns(ctx, getAssets()).soil, X0 - 60, GY + 1, X1 - X0 + 120, 118, bury);
    ctx.fillStyle = `rgba(46,44,42,${bury})`;
    ctx.fillRect(X0 - 60, GY, X1 - X0 + 120, 5);
  }

  // Plinth beam
  const plinth = easeOut(seg(p, 0.19, 0.26));
  if (plinth > 0) {
    const w = (X1 - X0 + 20) * plinth;
    ctx.fillStyle = mix(CONCRETE, STONE, seg(p, 0.7, 0.76));
    ctx.fillRect(X0 - 10, GY - PL, w, PL);
    if (plinth > 0.95) {
      ctx.fillStyle = mix(CONCRETE_SIDE, STONE_SIDE, seg(p, 0.7, 0.76));
      ctx.beginPath();
      ctx.moveTo(X1 + 10, GY - PL);
      ctx.lineTo(X1 + 10 + OX, GY - PL + OY);
      ctx.lineTo(X1 + 10 + OX, GY + OY);
      ctx.lineTo(X1 + 10, GY);
      ctx.fill();
    }
  }

  /* ---------- stage 3+: building, floor by floor ---------- */
  const sp = seg(p, 0.26, 0.56);
  const mp = seg(p, 0.56, 0.7);
  const fin = seg(p, 0.7, 0.8);
  const glass = seg(p, 0.74, 0.84);
  const accents = easeInOut(seg(p, 0.79, 0.87));

  let builtTop = GY - PL; // highest y reached so far (for crane hook & scaffold)

  for (let i = 0; i < FLOORS; i++) {
    const local = clamp(sp * FLOORS - i);
    if (local <= 0) break;
    const c = easeOut(seg(local, 0, 0.55));
    const sl = easeOut(seg(local, 0.45, 1));
    const bottom = yb(i);
    const colH = (FH - ST) * c;
    builtTop = Math.min(builtTop, bottom - colH, sl > 0 ? yt(i) : Infinity);

    const wall = easeOut(clamp((mp - i * 0.07) / 0.5));
    const f = clamp((fin - i * 0.05) / 0.65);
    const g = clamp((glass - i * 0.04) / 0.7);
    const concrete = mix(CONCRETE, STONE, f);
    const concreteSide = mix(CONCRETE_SIDE, STONE_SIDE, f);

    // Back columns (visible through the open frame)
    if (wall < 1) {
      ctx.fillStyle = `rgba(70,67,62,${1 - wall})`;
      for (let k = 0; k < 5; k++) ctx.fillRect(colX(k) + OX, bottom + OY - colH, CW, colH);
    }

    // Side wall
    if (wall > 0) {
      const hh = (FH - ST) * wall;
      ctx.fillStyle = mix(BRICK_SIDE, STONE_SIDE, f);
      ctx.beginPath();
      ctx.moveTo(X1, bottom);
      ctx.lineTo(X1 + OX, bottom + OY);
      ctx.lineTo(X1 + OX, bottom + OY - hh);
      ctx.lineTo(X1, bottom - hh);
      ctx.fill();
      // side windows
      if (wall > 0.9) {
        [0.18, 0.58].forEach((fx, wi) => {
          const x1 = X1 + OX * fx;
          const x2 = X1 + OX * (fx + 0.26);
          const top1 = bottom - (FH - ST) + 14 + OY * fx;
          const top2 = bottom - (FH - ST) + 14 + OY * (fx + 0.26);
          const wh = FH - ST - 30;
          const sid = i * 31 + wi * 7 + 3;
          const lit = night > 0 && hash(sid) < 0.75 && night > hash(sid) * 0.9;
          const level = 0.45 + 0.4 * hash(sid + 5); // side rooms read dimmer than the lit front
          ctx.fillStyle = lit ? `rgba(236,200,120,${level * (0.6 + 0.4 * night)})` : mix([12, 12, 12], [21, 64, 103], g);
          ctx.beginPath();
          ctx.moveTo(x1, top1);
          ctx.lineTo(x2, top2);
          ctx.lineTo(x2, top2 + wh);
          ctx.lineTo(x1, top1 + wh);
          ctx.closePath();
          ctx.fill();
          if (f > 0.3) {
            const a = clamp((f - 0.3) / 0.7);
            ctx.strokeStyle = `rgba(52,44,34,${0.7 * a})`;
            ctx.lineWidth = 1.5;
            ctx.stroke();
            // sill following the oblique
            ctx.fillStyle = `rgba(206,198,182,${a})`;
            ctx.beginPath();
            ctx.moveTo(x1 - 3, top1 + wh);
            ctx.lineTo(x2 + 3, top2 + wh);
            ctx.lineTo(x2 + 3, top2 + wh + 3);
            ctx.lineTo(x1 - 3, top1 + wh + 3);
            ctx.closePath();
            ctx.fill();
          }
        });
      }
    }

    // Front walls per bay
    if (wall > 0) {
      for (let b = 0; b < 4; b++) {
        const bx = colX(b) + CW;
        const bw = colX(b + 1) - bx;
        const hh = FH - ST;
        const fillTop = bottom - hh * wall;
        const entrance = i === 0 && (b === 1 || b === 2);
        const balcony = i > 0 && (b === 1 || b === 2);
        const wx = entrance ? bx + 6 : balcony ? bx + bw * 0.14 : bx + bw * 0.18;
        const ww = entrance ? bw - 12 : balcony ? bw * 0.72 : bw * 0.64;
        const wy = entrance ? bottom - hh + 8 : balcony ? bottom - hh + 10 : bottom - hh + 12;
        const wh = entrance ? hh - 8 : balcony ? hh - 10 : hh - 26;

        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, fillTop, bw, bottom - fillTop);
        ctx.clip();

        ctx.fillStyle = mix(BRICK, STONE, f);
        ctx.fillRect(bx, bottom - hh, bw, hh);
        if (f > 0) {
          // soft shadow cast by the slab above + gentle falloff towards the floor
          const sh = ctx.createLinearGradient(0, bottom - hh, 0, bottom);
          sh.addColorStop(0, `rgba(0,0,0,${0.22 * f})`);
          sh.addColorStop(0.22, "rgba(0,0,0,0)");
          sh.addColorStop(1, `rgba(0,0,0,${0.06 * f})`);
          ctx.fillStyle = sh;
          ctx.fillRect(bx, bottom - hh, bw, hh);
        }
        // brick coursing
        if (f < 1) {
          ctx.strokeStyle = `rgba(0,0,0,${0.35 * (1 - f)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let row = 0, yy = bottom; yy > bottom - hh; yy -= 7, row++) {
            ctx.moveTo(bx, yy);
            ctx.lineTo(bx + bw, yy);
            for (let xx = bx + (row % 2 ? 7 : 0); xx < bx + bw; xx += 14) {
              ctx.moveTo(xx, yy);
              ctx.lineTo(xx, yy - 7);
            }
          }
          ctx.stroke();
        }
        // opening
        const id = i * 10 + b;
        const rnd = hash(id);
        // ~1 in 5 homes stays dark; the rest switch on at staggered moments
        const lit = night > 0 && (entrance || rnd < 0.8) && night > rnd * 0.9;
        if (lit) {
          const level = entrance ? 1 : 0.6 + 0.4 * hash(id + 5);
          const cool = !entrance && hash(id + 9) > 0.75; // a few cooler white rooms
          const room = ctx.createLinearGradient(wx, wy, wx, wy + wh);
          room.addColorStop(0, cool ? `rgba(250,246,232,${level * night})` : `rgba(255,238,186,${level * night})`);
          room.addColorStop(1, cool ? `rgba(206,200,182,${level * night})` : `rgba(226,168,82,${level * night})`);
          // Soft glow spilling onto the wall: two translucent halos instead of shadowBlur,
          // which is very slow (one blur pass per window, ~28 windows, every frame).
          const glow = 0.12 * night * level;
          ctx.fillStyle = `rgba(251,223,104,${glow})`;
          ctx.fillRect(wx - 9, wy - 9, ww + 18, wh + 18);
          ctx.fillStyle = `rgba(251,223,104,${glow * 1.4})`;
          ctx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
          ctx.fillStyle = mix([10, 10, 10], [12, 48, 80], g);
          ctx.fillRect(wx, wy, ww, wh);
          ctx.fillStyle = room;
        } else {
          const gl = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
          gl.addColorStop(0, mix([10, 10, 10], [31, 78, 118], g));
          gl.addColorStop(1, mix([10, 10, 10], [12, 48, 80], g));
          ctx.fillStyle = gl;
        }
        ctx.fillRect(wx, wy, ww, wh);
        ctx.shadowBlur = 0;
        // curtains drawn across part of some lit windows
        if (lit && !entrance && hash(id + 11) > 0.5) {
          const cw = ww * (0.22 + 0.18 * hash(id + 13));
          const left = hash(id + 17) > 0.5;
          ctx.fillStyle = `rgba(122,78,38,${0.55 * night})`;
          ctx.fillRect(left ? wx : wx + ww - cw, wy, cw, wh);
          ctx.fillStyle = `rgba(0,0,0,${0.18 * night})`;
          for (let fx = 0; fx < cw; fx += 5) ctx.fillRect((left ? wx : wx + ww - cw) + fx, wy, 1.5, wh);
        }
        // reflection streak on glass
        if (g > 0 && !lit) {
          ctx.fillStyle = `rgba(255,255,255,${0.08 * g})`;
          ctx.beginPath();
          ctx.moveTo(wx + ww * 0.15, wy + wh);
          ctx.lineTo(wx + ww * 0.45, wy);
          ctx.lineTo(wx + ww * 0.6, wy);
          ctx.lineTo(wx + ww * 0.3, wy + wh);
          ctx.fill();
        }
        // mullion
        if (g > 0) {
          ctx.fillStyle = `rgba(231,174,48,${0.7 * g})`;
          ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
          if (!entrance && !balcony) ctx.fillRect(wx, wy + wh * 0.45, ww, 2);
          if (entrance) {
            ctx.fillRect(wx + ww * 0.25 - 1, wy, 2, wh);
            ctx.fillRect(wx + ww * 0.75 - 1, wy, 2, wh);
          }
          // frame
          ctx.strokeStyle = `rgba(52,44,34,${0.75 * g})`;
          ctx.lineWidth = 2;
          ctx.strokeRect(wx, wy, ww, wh);
        }
        if (f > 0.3) {
          const a = clamp((f - 0.3) / 0.7);
          // lintel
          ctx.fillStyle = `rgba(176,166,146,${a})`;
          ctx.fillRect(wx - 4, wy - 5, ww + 8, 4);
          // sill + its shadow (windows only)
          if (!entrance && !balcony) {
            ctx.fillStyle = `rgba(246,240,226,${a})`;
            ctx.fillRect(wx - 5, wy + wh, ww + 10, 4);
            ctx.fillStyle = `rgba(0,0,0,${0.22 * a})`;
            ctx.fillRect(wx - 3, wy + wh + 4, ww + 6, 3);
          }
        }
        ctx.restore();
      }
    }

    // Front columns
    ctx.fillStyle = concrete;
    for (let k = 0; k < 5; k++) ctx.fillRect(colX(k), bottom - colH, CW, colH);

    // Balconies on the two middle bays (floors 1+): ledge, glass railing, gold handrail
    if (i > 0 && f > 0) {
      const a = easeOut(f);
      for (const b of [1, 2]) {
        const lx = colX(b) + CW - 6;
        const lw = colX(b + 1) - colX(b) - CW + 12;
        // ledge + underside shadow
        ctx.fillStyle = mix(STONE_SIDE, STONE, 0.6, a);
        ctx.fillRect(lx, bottom - 3, lw, ST + 3);
        ctx.fillStyle = `rgba(0,0,0,${0.3 * a})`;
        ctx.fillRect(lx + 2, bottom + ST, lw - 4, 3);
        // glass railing
        const rh = 28;
        const glassRail = ctx.createLinearGradient(0, bottom - 3 - rh, 0, bottom - 3);
        glassRail.addColorStop(0, `rgba(170,200,215,${0.32 * a})`);
        glassRail.addColorStop(1, `rgba(120,150,170,${0.16 * a})`);
        ctx.fillStyle = glassRail;
        ctx.fillRect(lx, bottom - 3 - rh, lw, rh);
        // posts + handrail
        ctx.fillStyle = `rgba(231,174,48,${0.9 * a})`;
        for (let k = 0; k <= 4; k++) ctx.fillRect(lx + (k * (lw - 2)) / 4, bottom - 3 - rh, 2, rh);
        ctx.fillStyle = `rgba(251,223,104,${a})`;
        ctx.fillRect(lx - 1, bottom - 5 - rh, lw + 2, 3);
      }
    }

    // Starter bars on the floor under construction
    if (c > 0 && c < 1 && sl < 0.2) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const x = colX(k);
        ctx.moveTo(x + 4, bottom - colH);
        ctx.lineTo(x + 4, bottom - colH - 18);
        ctx.moveTo(x + CW - 4, bottom - colH);
        ctx.lineTo(x + CW - 4, bottom - colH - 18);
      }
      ctx.stroke();
    }

    // Slab: top face, front edge, side edge
    if (sl > 0) {
      const top = yt(i);
      const sw = (X1 - X0 + 12) * sl;
      ctx.fillStyle = mix([100, 97, 91], [190, 182, 166], f);
      ctx.beginPath();
      ctx.moveTo(X0 - 6, top);
      ctx.lineTo(X0 - 6 + sw, top);
      ctx.lineTo(X0 - 6 + sw + OX, top + OY);
      ctx.lineTo(X0 - 6 + OX, top + OY);
      ctx.fill();
      ctx.fillStyle = concrete;
      ctx.fillRect(X0 - 6, top, sw, ST);
      if (sl > 0.97) {
        ctx.fillStyle = concreteSide;
        ctx.beginPath();
        ctx.moveTo(X1 + 6, top);
        ctx.lineTo(X1 + 6 + OX, top + OY);
        ctx.lineTo(X1 + 6 + OX, top + OY + ST);
        ctx.lineTo(X1 + 6, top + ST);
        ctx.fill();
      }
      // gold slab band once finished
      if (accents > 0) {
        ctx.fillStyle = `rgba(231,174,48,${accents})`;
        ctx.fillRect(X0 - 6, top + ST - 3, (X1 - X0 + 12) * accents, 3);
      }
    }
  }

  /* ---------- parapet, gold fins and the logo roof ---------- */
  const parapet = easeOut(seg(p, 0.76, 0.82));
  if (parapet > 0) {
    const h = 22 * parapet;
    ctx.fillStyle = mix(STONE, STONE, 0);
    ctx.fillRect(X0 - 6, TOP - h, X1 - X0 + 12, h);
    ctx.fillStyle = mix(STONE_SIDE, STONE_SIDE, 0);
    ctx.beginPath();
    ctx.moveTo(X1 + 6, TOP - h);
    ctx.lineTo(X1 + 6 + OX, TOP - h + OY);
    ctx.lineTo(X1 + 6 + OX, TOP + OY);
    ctx.lineTo(X1 + 6, TOP);
    ctx.fill();
    // coping
    ctx.fillStyle = `rgba(246,240,226,${parapet})`;
    ctx.fillRect(X0 - 10, TOP - h - 3, X1 - X0 + 20, 4);
  }
  if (accents > 0) {
    ctx.fillStyle = GOLD;
    for (let k = 0; k < 5; k++) {
      const h = (GY - PL - TOP) * accents;
      ctx.fillRect(colX(k) + CW / 2 - 2, GY - PL - h, 4, h);
    }
  }

  const roof = easeInOut(seg(p, 0.84, 0.94));
  if (roof > 0) {
    const L = { x: X0 - 34, y: TOP - 22 };
    const A = { x: (X0 + X1) / 2, y: TOP - 150 };
    const R = { x: X1 + 34, y: TOP - 22 };
    const back = (pt: { x: number; y: number }) => ({ x: pt.x + OX, y: pt.y + OY });
    const fillA = easeOut(clamp(roof * 1.4));

    // Roof planes running back in the oblique: far-left slope, then the right slope
    const Ab = back(A);
    const Lb = back(L);
    const Rb = back(R);
    ctx.fillStyle = mix([58, 52, 46], [36, 34, 36], night, fillA);
    ctx.beginPath();
    ctx.moveTo(L.x, L.y);
    ctx.lineTo(A.x, A.y);
    ctx.lineTo(Ab.x, Ab.y);
    ctx.lineTo(Lb.x, Lb.y);
    ctx.closePath();
    ctx.fill();
    const slope = ctx.createLinearGradient(A.x, A.y, R.x + OX, R.y);
    slope.addColorStop(0, mix([46, 40, 34], [28, 26, 28], night, fillA));
    slope.addColorStop(1, mix([30, 26, 22], [18, 17, 19], night, fillA));
    ctx.fillStyle = slope;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(Ab.x, Ab.y);
    ctx.lineTo(Rb.x, Rb.y);
    ctx.lineTo(R.x, R.y);
    ctx.closePath();
    ctx.fill();
    // roof tile courses on the right slope
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = `rgba(0,0,0,${0.35 * fillA})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let q = 0.08; q < 1; q += 0.08) {
      const sx = lerp(A.x, R.x, q);
      const sy = lerp(A.y, R.y, q);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + OX, sy + OY);
    }
    ctx.stroke();
    ctx.restore();

    // Front gable (pediment) in stone, with a recessed tympanum
    const ped = ctx.createLinearGradient(0, A.y, 0, L.y);
    ped.addColorStop(0, mix([236, 229, 214], [200, 190, 170], night * 0.4, fillA));
    ped.addColorStop(1, mix([212, 203, 186], [176, 166, 146], night * 0.4, fillA));
    ctx.fillStyle = ped;
    ctx.beginPath();
    ctx.moveTo(L.x, L.y);
    ctx.lineTo(A.x, A.y);
    ctx.lineTo(R.x, R.y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = `rgba(0,0,0,${0.08 * fillA})`;
    ctx.beginPath();
    ctx.moveTo(X0 + 120, TOP - 22);
    ctx.lineTo(A.x, TOP - 104);
    ctx.lineTo(X1 - 120, TOP - 22);
    ctx.closePath();
    ctx.fill();
    // base cornice of the gable
    ctx.fillStyle = `rgba(246,240,226,${fillA})`;
    ctx.fillRect(L.x, L.y - 4, R.x - L.x, 5);

    // Arched window in the gable, echoing the logo
    const aw = 34;
    const ah = 40;
    const ax = A.x - aw / 2;
    const ay = TOP - 30 - ah;
    ctx.beginPath();
    ctx.moveTo(ax, ay + ah);
    ctx.lineTo(ax, ay + aw / 2);
    ctx.arc(A.x, ay + aw / 2, aw / 2, Math.PI, 0);
    ctx.lineTo(ax + aw, ay + ah);
    ctx.closePath();
    if (night > 0.2) {
      ctx.fillStyle = `rgba(255,232,170,${fillA * (0.4 + 0.6 * night)})`;
      ctx.shadowColor = "rgba(251,223,104,0.9)";
      ctx.shadowBlur = 16 * night;
    } else {
      ctx.fillStyle = mix([20, 22, 26], [31, 78, 118], 0.6, fillA);
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(231,174,48,${fillA})`;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(A.x, ay);
    ctx.lineTo(A.x, ay + ah);
    ctx.moveTo(ax, ay + ah * 0.55);
    ctx.lineTo(ax + aw, ay + ah * 0.55);
    ctx.stroke();

    // Gold trims: outer gable, inner gable, ridge and eave
    const drawGable = (l: typeof L, a: typeof A, r: typeof R, prog: number, width: number) => {
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      if (prog <= 0.5) {
        const q = prog / 0.5;
        ctx.lineTo(lerp(l.x, a.x, q), lerp(l.y, a.y, q));
      } else {
        const q = (prog - 0.5) / 0.5;
        ctx.lineTo(a.x, a.y);
        ctx.lineTo(lerp(a.x, r.x, q), lerp(a.y, r.y, q));
      }
      ctx.lineWidth = width;
      ctx.stroke();
    };
    const grad = ctx.createLinearGradient(L.x, A.y, R.x, L.y);
    grad.addColorStop(0, "#9A5A06");
    grad.addColorStop(0.45, GOLD_LIGHT);
    grad.addColorStop(0.55, "#FDF29C");
    grad.addColorStop(1, "#B8740F");
    ctx.strokeStyle = grad;
    ctx.lineJoin = "miter";
    ctx.shadowColor = `rgba(251,223,104,${0.6 * night})`;
    ctx.shadowBlur = 24 * night;
    drawGable(L, A, R, roof, 14);
    drawGable({ x: X0 + 120, y: TOP - 22 }, { x: A.x, y: TOP - 104 }, { x: X1 - 120, y: TOP - 22 }, clamp(roof * 1.2 - 0.2), 9);
    ctx.shadowBlur = 0;
    ctx.strokeStyle = `rgba(231,174,48,${0.8 * fillA})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(A.x, A.y);
    ctx.lineTo(Ab.x, Ab.y);
    ctx.moveTo(R.x, R.y);
    ctx.lineTo(Rb.x, Rb.y);
    ctx.stroke();
  }

  /* ---------- scaffolding ---------- */
  const scaf = seg(p, 0.5, 0.58) * (1 - seg(p, 0.76, 0.84));
  if (scaf > 0) {
    const topY = Math.max(builtTop - 20, TOP - 30);
    ctx.strokeStyle = `rgba(231,174,48,${0.55 * scaf})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let x = X0 - 24; x <= X1 + 24; x += 68) {
      ctx.moveTo(x, GY);
      ctx.lineTo(x, topY);
    }
    for (let y = GY - 40; y >= topY; y -= 40) {
      ctx.moveTo(X0 - 24, y);
      ctx.lineTo(X1 + 24, y);
    }
    for (let y = GY; y > topY + 40; y -= 80) {
      for (let x = X0 - 24; x < X1 + 24 - 68; x += 136) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 68, y - 80);
      }
    }
    ctx.stroke();
  }

  /* ---------- tower crane ---------- */
  const craneIn = easeOut(seg(p, 0.17, 0.27));
  const craneOut = seg(p, 0.78, 0.86);
  if (craneIn > 0 && craneOut < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - craneOut;
    ctx.translate(0, craneOut * 120);
    const mastTop = lerp(GY, MAST_TOP, craneIn);
    // base
    ctx.fillStyle = "#2a2a2a";
    ctx.fillRect(MAST_X - 30, GY - 14, 82, 14);
    // mast lattice
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(MAST_X, GY - 14);
    ctx.lineTo(MAST_X, mastTop);
    ctx.moveTo(MAST_X + 22, GY - 14);
    ctx.lineTo(MAST_X + 22, mastTop);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let y = GY - 14, flip = 0; y > mastTop + 22; y -= 22, flip ^= 1) {
      ctx.moveTo(MAST_X + (flip ? 22 : 0), y);
      ctx.lineTo(MAST_X + (flip ? 0 : 22), y - 22);
      ctx.moveTo(MAST_X, y);
      ctx.lineTo(MAST_X + 22, y);
    }
    ctx.stroke();

    const jibA = seg(craneIn, 0.8, 1);
    if (jibA > 0) {
      ctx.globalAlpha = (1 - craneOut) * jibA;
      const jy = mastTop;
      const tipX = MAST_X + 700;
      const tailX = MAST_X - 170;
      const apexY = jy - 64;
      // apex + ties
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(MAST_X, jy);
      ctx.lineTo(MAST_X + 11, apexY);
      ctx.lineTo(MAST_X + 22, jy);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(MAST_X + 11, apexY);
      ctx.lineTo(tipX - 80, jy - 16);
      ctx.moveTo(MAST_X + 11, apexY);
      ctx.lineTo(tailX + 10, jy - 16);
      ctx.stroke();
      // jib chords + lattice
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tailX, jy);
      ctx.lineTo(tipX, jy);
      ctx.moveTo(tailX, jy - 16);
      ctx.lineTo(tipX - 20, jy - 16);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = tailX, flip = 0; x < tipX - 20; x += 20, flip ^= 1) {
        ctx.moveTo(x, flip ? jy - 16 : jy);
        ctx.lineTo(x + 20, flip ? jy : jy - 16);
      }
      ctx.stroke();
      // counterweight & cab
      ctx.fillStyle = "#3a3a3a";
      ctx.fillRect(tailX, jy, 50, 30);
      ctx.fillStyle = GOLD;
      ctx.fillRect(MAST_X + 22, jy + 2, 30, 24);
      ctx.fillStyle = "#111";
      ctx.fillRect(MAST_X + 30, jy + 6, 18, 10);

      // trolley + hook
      const trolley = lerp(MAST_X + 260, tipX - 40, 0.5 + 0.5 * Math.sin(t * 0.35 + p * 12));
      const hookY = Math.min(builtTop - 60, GY - 120) + Math.sin(t * 1.4) * 5;
      const sway = Math.sin(t * 1.1) * 3;
      ctx.fillStyle = "#222";
      ctx.fillRect(trolley - 10, jy, 20, 8);
      ctx.strokeStyle = "rgba(245,242,235,0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(trolley - 3, jy + 8);
      ctx.lineTo(trolley - 3 + sway, hookY);
      ctx.moveTo(trolley + 3, jy + 8);
      ctx.lineTo(trolley + 3 + sway, hookY);
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.fillRect(trolley - 6 + sway, hookY, 12, 10);
      // load: bundled steel
      const load = 1 - seg(p, 0.6, 0.68);
      if (load > 0) {
        ctx.globalAlpha = (1 - craneOut) * jibA * load;
        ctx.strokeStyle = "rgba(245,242,235,0.5)";
        ctx.beginPath();
        ctx.moveTo(trolley + sway, hookY + 10);
        ctx.lineTo(trolley - 40 + sway, hookY + 34);
        ctx.moveTo(trolley + sway, hookY + 10);
        ctx.lineTo(trolley + 40 + sway, hookY + 34);
        ctx.stroke();
        ctx.fillStyle = "#6b6b6b";
        for (let r = 0; r < 3; r++) ctx.fillRect(trolley - 52 + sway, hookY + 34 + r * 5, 104, 3);
      }
    }
    ctx.restore();
  }

  /* ---------- finishing details: entrance, steps, name on the parapet ---------- */
  if (accents > 0) {
    const ex0 = colX(1) - 12;
    const ex1 = colX(3) + CW + 12;
    const eTop = yb(0) - (FH - ST) + 2;
    // steps up to the lobby
    ctx.fillStyle = `rgba(232,224,208,${accents})`;
    ctx.fillRect(ex0 + 20, GY - 7, ex1 - ex0 - 40, 7);
    ctx.fillStyle = `rgba(206,197,180,${accents})`;
    ctx.fillRect(ex0 + 34, GY - PL, ex1 - ex0 - 68, 7);
    // canopy slab with gold fascia and underside downlights
    ctx.fillStyle = `rgba(236,229,214,${accents})`;
    ctx.fillRect(ex0, eTop - 10, ex1 - ex0, 10);
    ctx.fillStyle = `rgba(231,174,48,${accents})`;
    ctx.fillRect(ex0, eTop - 4, ex1 - ex0, 3);
    ctx.fillStyle = `rgba(0,0,0,${0.3 * accents})`;
    ctx.fillRect(ex0 + 4, eTop, ex1 - ex0 - 8, 3);
    for (let k = 0; k < 5; k++) {
      const lx = lerp(ex0 + 24, ex1 - 24, k / 4);
      ctx.fillStyle = `rgba(255,236,186,${accents * (0.5 + 0.5 * night)})`;
      ctx.fillRect(lx - 3, eTop, 6, 2);
      if (night > 0) {
        const cone = ctx.createLinearGradient(0, eTop, 0, GY);
        cone.addColorStop(0, `rgba(255,232,170,${0.22 * night * accents})`);
        cone.addColorStop(1, "rgba(255,232,170,0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(lx - 3, eTop + 2);
        ctx.lineTo(lx + 3, eTop + 2);
        ctx.lineTo(lx + 22, GY);
        ctx.lineTo(lx - 22, GY);
        ctx.closePath();
        ctx.fill();
      }
    }
    // name on the parapet
    ctx.save();
    ctx.fillStyle = `rgba(160,124,50,${accents})`;
    ctx.font = `700 15px ${font}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = `rgba(251,223,104,${0.7 * night})`;
    ctx.shadowBlur = 10 * night;
    ctx.fillText("D E L P H I N   ·   A S S O C I A T E S", (X0 + X1) / 2, TOP - 10);
    ctx.restore();
  }

  /* ---------- handover: landscaping, lamps, up-lighting ---------- */
  const land = easeOut(seg(p, 0.86, 0.95));
  if (land > 0) {
    // street lamps either side of the forecourt
    [X0 - 26, X1 + 64].forEach((x, i) => {
      const sc = clamp(land * 1.3 - i * 0.1);
      if (sc <= 0) return;
      const hgt = 96 * sc;
      ctx.fillStyle = "#2b2620";
      ctx.fillRect(x - 2, GY - hgt, 4, hgt);
      ctx.fillRect(x - 6, GY - 4, 12, 4);
      ctx.fillStyle = GOLD;
      ctx.fillRect(x - 8, GY - hgt - 6, 16, 6);
      if (night > 0) {
        const glow = ctx.createRadialGradient(x, GY - hgt, 0, x, GY - hgt, 70);
        glow.addColorStop(0, `rgba(255,232,170,${0.55 * night * sc})`);
        glow.addColorStop(1, "rgba(255,232,170,0)");
        ctx.fillStyle = glow;
        ctx.fillRect(x - 70, GY - hgt - 70, 140, 140);
        ctx.fillStyle = `rgba(255,244,214,${night * sc})`;
        ctx.fillRect(x - 6, GY - hgt, 12, 3);
      }
    });
    // compound wall
    ctx.fillStyle = mix(STONE_SIDE, STONE_SIDE, 0, land);
    ctx.fillRect(X0 - 160, GY - 22 * land, 120, 22 * land);
    ctx.fillRect(X1 + 40, GY - 22 * land, 260, 22 * land);
    ctx.fillStyle = `rgba(231,174,48,${land})`;
    ctx.fillRect(X0 - 160, GY - 22 * land, 120, 3);
    ctx.fillRect(X1 + 40, GY - 22 * land, 260, 3);
    // trees
    [X0 - 120, X0 - 60, X1 + 110, X1 + 220].forEach((x, i) => {
      const sc = clamp(land * 1.4 - i * 0.12);
      if (sc <= 0) return;
      ctx.fillStyle = "#2a2118";
      ctx.fillRect(x - 3, GY - 40 * sc, 6, 40 * sc);
      ctx.fillStyle = mix([28, 36, 26], [18, 24, 18], night);
      ctx.beginPath();
      ctx.arc(x, GY - 58 * sc, 30 * sc, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(231,174,48,${0.35 * night})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // facade up-lighting
    if (night > 0) {
      const up = ctx.createLinearGradient(0, GY, 0, TOP);
      up.addColorStop(0, `rgba(251,223,104,${0.22 * night})`);
      up.addColorStop(1, "rgba(251,223,104,0)");
      ctx.fillStyle = up;
      ctx.fillRect(X0, TOP, X1 - X0, GY - TOP);
      // ground pool of light
      const pool = ctx.createRadialGradient((X0 + X1) / 2, GY, 0, (X0 + X1) / 2, GY, 420);
      pool.addColorStop(0, `rgba(251,223,104,${0.25 * night})`);
      pool.addColorStop(1, "rgba(251,223,104,0)");
      ctx.fillStyle = pool;
      ctx.fillRect(X0 - 420, GY - 60, X1 - X0 + 840, 200);
    }
  }

  ctx.restore();
  // Film grain, the left-side legibility shade and the vignette are static CSS layers
  // over the canvas (see the JSX below): painted once by the compositor instead of being
  // re-filled across the whole canvas on every frame.
}

// Edge colours for mobile Safari's bar tint, updated by drawScene (top) — the bottom of
// the canvas is always the soil cut-away.
const SCENE_EDGE: { top: RGB; bottom: RGB } = { top: [5, 9, 14], bottom: [13, 10, 8] };

// Star field rendered once per size, then blitted each frame
let starCache: { key: string; c: Cnv } | null = null;
function starField(W: number, groundScreen: number): Cnv {
  const w = Math.max(1, Math.round(W));
  const h = Math.max(1, Math.ceil(groundScreen));
  const key = `${w}x${h}`;
  if (starCache && starCache.key === key) return starCache.c;
  const c = makeCanvas(w, h);
  const x = ctxOf(c);
  for (let i = 0; i < 260; i++) {
    const fy = hash(i + 1900);
    const size = hash(i + 2900);
    if (size > 0.94) continue; // the bright ones twinkle live
    const a = (1 - fy * 0.65) * 0.6;
    const tint = hash(i + 4900);
    x.fillStyle = tint > 0.8 ? `rgba(205,218,255,${a})` : tint < 0.15 ? `rgba(255,230,196,${a})` : `rgba(246,245,240,${a})`;
    x.beginPath();
    x.arc(hash(i + 900) * w, fy * h * 0.8, size > 0.65 ? 1 : 0.65, 0, Math.PI * 2);
    x.fill();
  }
  starCache = { key, c };
  return c;
}

/* ========================================================================== */

export default function ScrollBuild() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [done, setDone] = useState(false);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    targetRef.current = v;
    let idx = 0;
    for (let i = 0; i < STAGES.length - 1; i++) if (v >= STAGES[i]) idx = i;
    setStage(idx);
    setDone(v > 0.95);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    targetRef.current = scrollYProgress.get();
    let current = targetRef.current;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let mobile = false;
    let raf = 0;
    let running = false;
    const start = performance.now();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const fontVar = getComputedStyle(document.body).getPropertyValue("--font-display").trim();
    const font = fontVar || "Impact, sans-serif";

    // Optional real image sequence: load the manifest, then fetch frames
    // in a coarse-to-fine order so scrubbing works before everything arrives.
    const frames: HTMLImageElement[] = [];
    let cancelled = false;
    fetch(MANIFEST_URL)
      .then((r) => (r.ok ? r.json() : null))
      .then((m: FrameManifest | null) => {
        if (cancelled || !m || !m.count) return;
        const small = window.innerWidth < 768;
        const order: number[] = [];
        const seen = new Set<number>();
        for (let step = 16; step >= 1; step = Math.floor(step / 2)) {
          for (let i = 0; i < m.count; i += step) if (!seen.has(i)) (seen.add(i), order.push(i));
        }
        for (let i = 0; i < m.count; i++) frames.push(new Image());
        let next = 0;
        const loadNext = () => {
          if (cancelled || next >= order.length) return;
          const idx = order[next++];
          const img = frames[idx];
          img.decoding = "async";
          img.onload = img.onerror = () => {
            if (idx === 0) render(current, 0);
            loadNext();
          };
          img.src = frameUrl(m, idx, small);
        };
        for (let k = 0; k < 6; k++) loadNext(); // 6 parallel requests
      })
      .catch(() => {});

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      mobile = W < 768;
      // Fill-rate is the bottleneck: 1.5x on phones, 2x max elsewhere, and never more
      // than ~2.4M canvas pixels (big desktop screens drop below 2x automatically).
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
      const maxPx = 2.4e6;
      if (W * H * dpr * dpr > maxPx) dpr = Math.max(1, Math.sqrt(maxPx / (W * H)));
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    const render = (p: number, t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const ready = (im?: HTMLImageElement) => !!im && im.complete && im.naturalWidth > 0;
      if (frames.length && ready(frames[0])) {
        const idx = Math.round(p * (frames.length - 1));
        // nearest loaded frame (search outward from idx)
        let img: HTMLImageElement | undefined;
        for (let d = 0; d < frames.length && !img; d++) {
          if (ready(frames[idx - d])) img = frames[idx - d];
          else if (ready(frames[idx + d])) img = frames[idx + d];
        }
        ctx.fillStyle = "#05090E";
        ctx.fillRect(0, 0, W, H);
        if (img) {
          const sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
          const iw = img.naturalWidth * sc;
          const ih = img.naturalHeight * sc;
          ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
        }
        // Darken the left side for caption legibility + bottom for the rail
        const gl = ctx.createLinearGradient(0, 0, W, 0);
        gl.addColorStop(0, "rgba(5,9,14,0.85)");
        gl.addColorStop(mobile ? 0.9 : 0.45, "rgba(5,9,14,0.1)");
        gl.addColorStop(1, "rgba(5,9,14,0)");
        ctx.fillStyle = gl;
        ctx.fillRect(0, 0, W, H);
        const gb = ctx.createLinearGradient(0, H * 0.55, 0, H);
        gb.addColorStop(0, "rgba(5,9,14,0)");
        gb.addColorStop(1, "rgba(5,9,14,0.9)");
        ctx.fillStyle = gb;
        ctx.fillRect(0, 0, W, H);
        const gt = ctx.createLinearGradient(0, 0, 0, H * 0.35);
        gt.addColorStop(0, "rgba(5,9,14,0.75)");
        gt.addColorStop(1, "rgba(5,9,14,0)");
        ctx.fillStyle = gt;
        ctx.fillRect(0, 0, W, H);
        return;
      }
      drawScene(ctx, W, H, p, t, font, mobile);
    };

    let frame = 0;
    let lastNow = 0;
    let lastRender = 0;
    const tick = (now: number) => {
      if (running) raf = requestAnimationFrame(tick);
      const dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 1 / 60;
      lastNow = now;
      const t = reduce ? 0 : (now - start) / 1000;
      // Frame-rate independent easing (same feel at 60Hz and on 120Hz ProMotion screens)
      const k = reduce ? 1 : 1 - Math.pow(0.9, dt * 60);
      current += (targetRef.current - current) * k;
      const settled = Math.abs(targetRef.current - current) < 0.0005;
      if (settled) current = targetRef.current;
      // While scrolling: every frame. At rest only ambient motion (clouds, traffic)
      // remains, so ~30fps is plenty and leaves the GPU free for the rest of the page.
      if (settled && now - lastRender < 30) return;
      lastRender = now;
      render(current, t);
      // Publish the edge colours for mobile Safari's bars (EdgeColorSync); computed from the
      // scene, not read back from the GPU. The CSS vignette darkens the edges ~30%.
      if (++frame % 15 === 0) {
        const host = canvas.parentElement;
        const hex = (c: RGB) => "#" + c.map((v) => Math.round(v * 0.7).toString(16).padStart(2, "0")).join("");
        const top = hex(SCENE_EDGE.top);
        const bottom = hex(SCENE_EDGE.bottom);
        if (host && host.dataset.edgeColor !== top) host.dataset.edgeColor = top;
        if (host && host.dataset.edgeBottom !== bottom) host.dataset.edgeBottom = bottom;
      }
      if (percentRef.current) percentRef.current.textContent = String(Math.round(current * 100)).padStart(2, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${current})`;
    };

    resize();
    render(current, 0);

    const ro = new ResizeObserver(() => {
      resize();
      render(current, (performance.now() - start) / 1000);
    });
    ro.observe(canvas);

    // Only animate while the section is on screen
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          raf = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { rootMargin: "100px" }
    );
    io.observe(section);

    return () => {
      cancelled = true;
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [scrollYProgress]);

  const current = process[stage];

  return (
    <section ref={sectionRef} id="how-we-build" className="relative h-[520vh] bg-ink" aria-label="How we build: from blueprint to handover">
      <div className="edge-free sticky top-0 h-[100lvh] w-full overflow-hidden">
        <div className="edge-free-inner">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
        {/* Static overlays, composited once (they used to be re-filled on the canvas every frame) */}
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-[rgba(3,5,9,0.6)] via-transparent via-50% to-transparent md:block" aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_75%_at_50%_50%,transparent_45%,rgba(0,0,0,0.55)_100%)]" aria-hidden />
        <div className="grain pointer-events-none absolute inset-0" aria-hidden />

        {/* Section heading */}
        <div className="container-site pointer-events-none relative z-10 pt-24 sm:pt-28 lg:pt-32">
          <div className="eyebrow text-gold-400">
            <span className="block h-px w-10 bg-current" aria-hidden />
            How we build
          </div>
          <h2 className="mt-4 max-w-md font-display text-3xl font-bold uppercase leading-[0.95] tracking-tight text-paper sm:text-5xl lg:text-6xl">
            From blueprint <span className="text-gold-metal">to handover</span>
          </h2>
        </div>

        {/* Stage caption */}
        <div className="container-site pointer-events-none absolute inset-x-0 bottom-[calc(7rem+env(safe-area-inset-bottom))] z-10 sm:bottom-[calc(8rem+env(safe-area-inset-bottom))] lg:bottom-auto lg:top-1/2 lg:-translate-y-[20%]">
          <div className="max-w-sm lg:max-w-[30%]">
            <AnimatePresence mode="wait">
              <motion.div
                key={stage}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-end gap-3">
                  <span className="text-stroke-gold font-display text-7xl font-bold leading-none sm:text-8xl lg:text-9xl">{current.step}</span>
                  <span className="mb-2 font-display text-lg font-semibold text-paper/40">/ 06</span>
                </div>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide text-paper sm:text-3xl">{current.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-paper/65 sm:text-base">{current.description}</p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Final tagline */}
        <AnimatePresence>
          {done && (
            <motion.p
              initial={{ opacity: 0, y: 20, letterSpacing: "0.5em" }}
              animate={{ opacity: 1, y: 0, letterSpacing: "0.2em" }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute right-6 top-28 z-10 hidden font-display text-sm font-semibold uppercase text-gold-300 lg:block lg:right-12 lg:top-36"
            >
              We create comfort
            </motion.p>
          )}
        </AnimatePresence>

        {/* Progress rail */}
        <div className="container-site absolute inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-10 sm:bottom-[calc(2.5rem+env(safe-area-inset-bottom))]">
          <div className="mb-3 flex items-baseline gap-4 font-display uppercase tracking-[0.2em]">
            <span className="text-xs text-paper/50">Construction progress</span>
            <span className="text-2xl font-bold tabular-nums text-paper sm:text-3xl">
              <span ref={percentRef}>00</span>
              <span className="text-gold-500">%</span>
            </span>
            <a
              href="/services#process"
              className="pointer-events-auto ml-auto hidden items-center gap-2 border-b border-gold-500/60 pb-0.5 text-xs font-semibold text-gold-300 transition-colors hover:text-paper sm:inline-flex"
            >
              View our full process →
            </a>
          </div>
          <div className="relative h-[3px] w-full bg-paper/10">
            <div ref={barRef} className="absolute inset-0 origin-left bg-gold-metal" style={{ transform: "scaleX(0)" }} />
            {STAGES.slice(1, -1).map((s) => (
              <span key={s} className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-paper/40" style={{ left: `${s * 100}%` }} aria-hidden />
            ))}
          </div>
          <ol className="mt-3 hidden grid-cols-6 md:grid">
            {process.map((pr, i) => (
              <li
                key={pr.step}
                className={`font-display text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors duration-500 ${
                  i === stage ? "text-gold-400" : i < stage ? "text-paper/60" : "text-paper/25"
                }`}
              >
                {pr.step} {pr.title}
              </li>
            ))}
          </ol>
        </div>
        </div>
      </div>
    </section>
  );
}
