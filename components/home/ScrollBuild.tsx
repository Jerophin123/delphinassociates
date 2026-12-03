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
const GOLD = "#C9A24A";
const GOLD_LIGHT = "#F3D98B";
const CONCRETE: RGB = [128, 124, 116];
const CONCRETE_SIDE: RGB = [84, 81, 76];
const BRICK: RGB = [74, 58, 46];
const BRICK_SIDE: RGB = [52, 41, 33];
const STONE: RGB = [222, 214, 198];
const STONE_SIDE: RGB = [150, 143, 130];

// Distant skyline, generated once
const SKYLINE = Array.from({ length: 70 }, (_, i) => {
  const w = 40 + hash(i) * 70;
  return { x: -1500 + i * 66, w, h: 60 + hash(i + 50) * 200, seed: i };
});

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, p: number, t: number, font: string, mobile: boolean) {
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

  /* ---------- sky ---------- */
  const sky = ctx.createLinearGradient(0, 0, 0, groundScreen);
  sky.addColorStop(0, mix([12, 13, 16], [4, 5, 9], night));
  sky.addColorStop(0.7, mix([22, 18, 14], [8, 9, 14], night));
  sky.addColorStop(1, mix([48, 34, 18], [16, 15, 18], night));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars
  if (night > 0) {
    for (let i = 0; i < 90; i++) {
      const sx = hash(i + 900) * W;
      const sy = hash(i + 1900) * groundScreen * 0.75;
      const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
      ctx.fillStyle = `rgba(245,242,235,${night * 0.6 * tw})`;
      ctx.fillRect(sx, sy, 1.4, 1.4);
    }
  }

  ctx.save();
  ctx.translate(tx, ty);
  ctx.scale(s, s);

  // Setting sun glow on the horizon
  const sun = ctx.createRadialGradient(260, GY - 30, 0, 260, GY - 30, 700);
  sun.addColorStop(0, `rgba(233,170,80,${0.35 * (1 - night)})`);
  sun.addColorStop(1, "rgba(233,170,80,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(-1600, -400, 4800, GY + 400);

  // Gold halo behind the building that grows as it completes
  const halo = ctx.createRadialGradient(930, 520, 0, 930, 520, 620);
  halo.addColorStop(0, `rgba(201,162,74,${0.06 + 0.16 * night})`);
  halo.addColorStop(1, "rgba(201,162,74,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(200, -200, 1500, 1100);

  // Blueprint grid (strong at the start, fades as the building becomes real)
  const gridA = 0.03 + 0.09 * (1 - seg(p, 0.3, 0.7));
  ctx.strokeStyle = `rgba(201,162,74,${gridA})`;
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

  // Distant skyline with parallax drift
  const drift = -60 * p;
  for (const b of SKYLINE) {
    const bx = b.x + drift;
    ctx.fillStyle = mix([26, 24, 22], [14, 14, 17], night, 0.9);
    ctx.fillRect(bx, GY - b.h, b.w, b.h);
    if (night > 0.05) {
      for (let wy = GY - b.h + 10; wy < GY - 10; wy += 14) {
        for (let wx = bx + 6; wx < bx + b.w - 6; wx += 12) {
          if (hash(wx * 0.37 + wy * 1.3 + b.seed) > 0.72) {
            ctx.fillStyle = `rgba(243,217,139,${0.35 * night})`;
            ctx.fillRect(wx, wy, 4, 5);
          }
        }
      }
    }
  }

  /* ---------- ground & soil (cutaway) ---------- */
  ctx.fillStyle = "#0E0C0A";
  ctx.fillRect(-1600, GY, 4800, 600);
  ctx.strokeStyle = "rgba(201,162,74,0.06)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -1600; x < 3200; x += 18) {
    ctx.moveTo(x, GY + 4);
    ctx.lineTo(x - 140, GY + 144);
  }
  ctx.stroke();

  // Excavation pit
  const dig = easeOut(seg(p, 0.06, 0.15));
  const backfill = seg(p, 0.22, 0.28);
  if (dig > 0) {
    ctx.fillStyle = `rgba(5,4,3,${0.95 * (1 - backfill * 0.7)})`;
    ctx.fillRect(X0 - 40, GY, X1 - X0 + 80, 115 * dig);
    ctx.strokeStyle = `rgba(201,162,74,${0.35 * (1 - backfill)})`;
    ctx.setLineDash([6, 6]);
    ctx.strokeRect(X0 - 40, GY, X1 - X0 + 80, 115 * dig);
    ctx.setLineDash([]);
  }

  // Ground line
  ctx.strokeStyle = mix([201, 162, 74], [201, 162, 74], 0, 0.7);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-1600, GY);
  ctx.lineTo(3200, GY);
  ctx.stroke();

  /* ---------- stage 1: survey ---------- */
  const ghost = seg(p, 0, 0.07) * (1 - seg(p, 0.42, 0.72));
  if (ghost > 0) {
    ctx.save();
    ctx.strokeStyle = `rgba(201,162,74,${0.55 * ghost})`;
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
    ctx.strokeStyle = `rgba(201,162,74,${0.8 * ghost})`;
    ctx.fillStyle = `rgba(227,196,116,${0.9 * ghost})`;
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
      ctx.strokeStyle = `rgba(243,217,139,${a})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, GY);
      ctx.lineTo(px, GY - 34 * a);
      ctx.stroke();
      ctx.fillStyle = `rgba(201,162,74,${a})`;
      ctx.beginPath();
      ctx.moveTo(px, GY - 34 * a);
      ctx.lineTo(px + 16, GY - 28 * a);
      ctx.lineTo(px, GY - 22 * a);
      ctx.fill();
    });
    // tripod theodolite
    const tx2 = 1400;
    ctx.strokeStyle = `rgba(201,162,74,${pegs})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tx2 - 22, GY);
    ctx.lineTo(tx2, GY - 60);
    ctx.lineTo(tx2 + 22, GY);
    ctx.moveTo(tx2, GY);
    ctx.lineTo(tx2, GY - 60);
    ctx.stroke();
    ctx.fillStyle = `rgba(201,162,74,${pegs})`;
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
          const lit = night > 0 && night > hash(i * 31 + wi * 7 + 3) * 0.9;
          ctx.fillStyle = lit ? `rgba(243,217,139,${0.55 + 0.4 * night})` : mix([12, 12, 12], [34, 44, 56], g);
          ctx.beginPath();
          ctx.moveTo(x1, top1);
          ctx.lineTo(x2, top2);
          ctx.lineTo(x2, top2 + wh);
          ctx.lineTo(x1, top1 + wh);
          ctx.fill();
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
        const wx = entrance ? bx + 6 : bx + bw * 0.18;
        const ww = entrance ? bw - 12 : bw * 0.64;
        const wy = entrance ? bottom - hh + 8 : bottom - hh + 12;
        const wh = entrance ? hh - 8 : hh - 26;

        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, fillTop, bw, bottom - fillTop);
        ctx.clip();

        ctx.fillStyle = mix(BRICK, STONE, f);
        ctx.fillRect(bx, bottom - hh, bw, hh);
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
        const lit = night > 0 && night > hash(id) * 0.9;
        if (lit) {
          ctx.fillStyle = `rgba(243,217,139,${0.6 + 0.4 * night})`;
          ctx.shadowColor = "rgba(243,217,139,0.8)";
          ctx.shadowBlur = 18 * night;
        } else {
          const gl = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
          gl.addColorStop(0, mix([10, 10, 10], [44, 56, 70], g));
          gl.addColorStop(1, mix([10, 10, 10], [20, 26, 34], g));
          ctx.fillStyle = gl;
        }
        ctx.fillRect(wx, wy, ww, wh);
        ctx.shadowBlur = 0;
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
          ctx.fillStyle = `rgba(201,162,74,${0.7 * g})`;
          ctx.fillRect(wx + ww / 2 - 1, wy, 2, wh);
          ctx.fillRect(wx, wy + wh * 0.45, ww, 2);
        }
        ctx.restore();
      }
    }

    // Front columns
    ctx.fillStyle = concrete;
    for (let k = 0; k < 5; k++) ctx.fillRect(colX(k), bottom - colH, CW, colH);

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
        ctx.fillStyle = `rgba(201,162,74,${accents})`;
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
    grad.addColorStop(0, "#8A6A22");
    grad.addColorStop(0.45, GOLD_LIGHT);
    grad.addColorStop(0.55, "#FFF1C2");
    grad.addColorStop(1, "#A8842F");
    ctx.strokeStyle = grad;
    ctx.lineJoin = "miter";
    ctx.shadowColor = `rgba(243,217,139,${0.6 * night})`;
    ctx.shadowBlur = 24 * night;
    drawGable(L, A, R, roof, 14);
    drawGable({ x: X0 + 120, y: TOP - 22 }, { x: A.x, y: TOP - 104 }, { x: X1 - 120, y: TOP - 22 }, clamp(roof * 1.2 - 0.2), 9);
    ctx.shadowBlur = 0;
  }

  /* ---------- scaffolding ---------- */
  const scaf = seg(p, 0.5, 0.58) * (1 - seg(p, 0.76, 0.84));
  if (scaf > 0) {
    const topY = Math.max(builtTop - 20, TOP - 30);
    ctx.strokeStyle = `rgba(201,162,74,${0.55 * scaf})`;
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

  /* ---------- handover: landscaping, lamps, up-lighting ---------- */
  const land = easeOut(seg(p, 0.86, 0.95));
  if (land > 0) {
    // compound wall
    ctx.fillStyle = mix(STONE_SIDE, STONE_SIDE, 0, land);
    ctx.fillRect(X0 - 160, GY - 22 * land, 120, 22 * land);
    ctx.fillRect(X1 + 40, GY - 22 * land, 260, 22 * land);
    ctx.fillStyle = `rgba(201,162,74,${land})`;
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
      ctx.strokeStyle = `rgba(201,162,74,${0.35 * night})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    // facade up-lighting
    if (night > 0) {
      const up = ctx.createLinearGradient(0, GY, 0, TOP);
      up.addColorStop(0, `rgba(243,217,139,${0.22 * night})`);
      up.addColorStop(1, "rgba(243,217,139,0)");
      ctx.fillStyle = up;
      ctx.fillRect(X0, TOP, X1 - X0, GY - TOP);
      // ground pool of light
      const pool = ctx.createRadialGradient((X0 + X1) / 2, GY, 0, (X0 + X1) / 2, GY, 420);
      pool.addColorStop(0, `rgba(243,217,139,${0.25 * night})`);
      pool.addColorStop(1, "rgba(243,217,139,0)");
      ctx.fillStyle = pool;
      ctx.fillRect(X0 - 420, GY - 60, X1 - X0 + 840, 200);
    }
  }

  ctx.restore();

  // Vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)");
  v.addColorStop(1, "rgba(0,0,0,0.55)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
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
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width;
      H = rect.height;
      mobile = W < 768;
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
        ctx.fillStyle = "#0B0B0B";
        ctx.fillRect(0, 0, W, H);
        if (img) {
          const sc = Math.max(W / img.naturalWidth, H / img.naturalHeight);
          const iw = img.naturalWidth * sc;
          const ih = img.naturalHeight * sc;
          ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
        }
        // Darken the left side for caption legibility + bottom for the rail
        const gl = ctx.createLinearGradient(0, 0, W, 0);
        gl.addColorStop(0, "rgba(11,11,11,0.85)");
        gl.addColorStop(mobile ? 0.9 : 0.45, "rgba(11,11,11,0.1)");
        gl.addColorStop(1, "rgba(11,11,11,0)");
        ctx.fillStyle = gl;
        ctx.fillRect(0, 0, W, H);
        const gb = ctx.createLinearGradient(0, H * 0.55, 0, H);
        gb.addColorStop(0, "rgba(11,11,11,0)");
        gb.addColorStop(1, "rgba(11,11,11,0.9)");
        ctx.fillStyle = gb;
        ctx.fillRect(0, 0, W, H);
        const gt = ctx.createLinearGradient(0, 0, 0, H * 0.35);
        gt.addColorStop(0, "rgba(11,11,11,0.75)");
        gt.addColorStop(1, "rgba(11,11,11,0)");
        ctx.fillStyle = gt;
        ctx.fillRect(0, 0, W, H);
        return;
      }
      drawScene(ctx, W, H, p, t, font, mobile);
    };

    const tick = (now: number) => {
      const t = reduce ? 0 : (now - start) / 1000;
      current += (targetRef.current - current) * (reduce ? 1 : 0.1);
      if (Math.abs(targetRef.current - current) < 0.0005) current = targetRef.current;
      render(current, t);
      if (percentRef.current) percentRef.current.textContent = String(Math.round(current * 100)).padStart(2, "0");
      if (barRef.current) barRef.current.style.transform = `scaleX(${current})`;
      if (running) raf = requestAnimationFrame(tick);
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
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />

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
        <div className="container-site pointer-events-none absolute inset-x-0 bottom-28 z-10 sm:bottom-32 lg:bottom-auto lg:top-1/2 lg:-translate-y-[20%]">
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
              You dream · We build
            </motion.p>
          )}
        </AnimatePresence>

        {/* Progress rail */}
        <div className="container-site absolute inset-x-0 bottom-6 z-10 sm:bottom-10">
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
    </section>
  );
}
