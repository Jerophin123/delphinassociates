#!/usr/bin/env node
/**
 * Convert a construction video into a scroll-scrubbed image sequence.
 *
 *   node scripts/make-frames.mjs path/to/build.mp4 [frameCount=160]
 *
 * Writes:
 *   public/build-sequence/desktop/frame_0001.webp ... (1920px wide)
 *   public/build-sequence/mobile/frame_0001.webp  ...  (960px wide)
 *   public/build-sequence/manifest.json
 *
 * The home page <ScrollBuild /> picks the manifest up automatically.
 * Requires ffmpeg + ffprobe on PATH.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const [, , input, countArg] = process.argv;
if (!input) {
  console.error("Usage: node scripts/make-frames.mjs <video> [frameCount]");
  process.exit(1);
}
const count = Number(countArg ?? 160);
const outRoot = path.join(process.cwd(), "public", "build-sequence");

const duration = Number(
  execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", input]).toString().trim()
);
if (!duration) throw new Error("Could not read video duration");
const fps = count / duration;

const sets = [
  { name: "desktop", width: 1920, quality: 74 },
  { name: "mobile", width: 960, quality: 70 },
];

for (const set of sets) {
  const dir = path.join(outRoot, set.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  execFileSync(
    "ffmpeg",
    [
      "-v", "error", "-y", "-i", input,
      "-vf", `fps=${fps.toFixed(5)},scale=${set.width}:-2:flags=lanczos`,
      "-frames:v", String(count),
      "-c:v", "libwebp", "-quality", String(set.quality), "-compression_level", "6",
      path.join(dir, "frame_%04d.webp"),
    ],
    { stdio: "inherit" }
  );
  console.log(`${set.name}: ${readdirSync(dir).length} frames`);
}

const written = readdirSync(path.join(outRoot, "desktop")).length;
writeFileSync(
  path.join(outRoot, "manifest.json"),
  JSON.stringify({ count: written, desktop: "/build-sequence/desktop/frame_{i}.webp", mobile: "/build-sequence/mobile/frame_{i}.webp", pad: 4 }, null, 2)
);
console.log(`manifest.json written (${written} frames)`);
