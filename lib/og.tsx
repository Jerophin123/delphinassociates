import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

/**
 * Branded Open Graph / Twitter card renderer (1200×630).
 * Used by every route's opengraph-image.tsx / twitter-image.tsx so link
 * previews on WhatsApp, LinkedIn, X, Facebook and Google all carry the
 * DEL badge, the DELPHIN ASSOCIATES wordmark and the navy/gold palette.
 */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

// Brand palette (tailwind.config.ts — sampled from the DEL badge)
const INK = "#05090E";
const GOLD = "#E7AE30";
const GOLD_LIGHT = "#FFE08A";
const STEEL = "#1F4E76";
const PAPER = "#F4F1EA";

const root = process.cwd();
const asset = (...p: string[]) => readFile(join(root, ...p));

async function dataUrl(publicPath: string, mime: string) {
  const buf = await asset("public", publicPath.replace(/^\//, ""));
  return `data:${mime};base64,${buf.toString("base64")}`;
}

async function fonts() {
  const [display, body, bodySemi] = await Promise.all([
    asset("assets", "og", "BarlowCondensed-Bold.ttf"),
    asset("assets", "og", "Barlow-Medium.ttf"),
    asset("assets", "og", "Barlow-SemiBold.ttf"),
  ]);
  return [
    { name: "Barlow Condensed", data: display, weight: 700 as const, style: "normal" as const },
    { name: "Barlow", data: body, weight: 500 as const, style: "normal" as const },
    { name: "Barlow", data: bodySemi, weight: 600 as const, style: "normal" as const },
  ];
}

export type OgCard = {
  /** Small gold label above the title, e.g. "OUR SERVICES" */
  eyebrow: string;
  /** Main headline */
  title: string;
  /** One supporting line */
  subtitle?: string;
  /** Optional photo from /public used as a darkened background (project pages) */
  photo?: string;
};

export async function renderOgImage({ eyebrow, title, subtitle, photo }: OgCard) {
  const [logo, bg, fontList] = await Promise.all([
    dataUrl("/logo-del.png", "image/png"),
    photo ? dataUrl(photo, "image/jpeg").catch(() => null) : Promise.resolve(null),
    fonts(),
  ]);

  const titleSize = title.length > 48 ? 58 : title.length > 30 ? 68 : 80;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: INK,
          fontFamily: "Barlow",
          color: PAPER,
        }}
      >
        {/* Background: project photo, or a steel-blue glow on navy */}
        {bg ? (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            src={bg}
            width={1200}
            height={630}
            style={{ position: "absolute", top: 0, left: 0, objectFit: "cover", width: 1200, height: 630 }}
          />
        ) : null}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: 1200,
            height: 630,
            display: "flex",
            backgroundImage: bg
              ? "linear-gradient(90deg, rgba(5,9,14,0.97) 0%, rgba(5,9,14,0.9) 50%, rgba(5,9,14,0.45) 100%)"
              : "radial-gradient(circle at 85% 25%, rgba(31,78,118,0.6) 0%, rgba(5,9,14,0) 55%)",
          }}
        />

        {/* Gold frame rule */}
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 28,
            right: 28,
            bottom: 28,
            display: "flex",
            border: `2px solid rgba(231,174,48,0.35)`,
            borderRadius: 6,
          }}
        />

        {/* Content */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "64px 80px 60px",
          }}
        >
          {/* Brand lock-up: badge + wordmark */}
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={logo} width={96} height={96} style={{ borderRadius: 48 }} />
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 22 }}>
              <div
                style={{
                  fontFamily: "Barlow Condensed",
                  fontSize: 44,
                  fontWeight: 700,
                  letterSpacing: 6,
                  lineHeight: 1,
                  color: PAPER,
                }}
              >
                DELPHIN
              </div>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  letterSpacing: 9,
                  marginTop: 6,
                  color: GOLD,
                }}
              >
                ASSOCIATES
              </div>
            </div>
          </div>

          {/* Headline block */}
          <div style={{ display: "flex", flexDirection: "column", maxWidth: bg ? 780 : 1040 }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 18 }}>
              <div style={{ width: 56, height: 4, background: GOLD, marginRight: 18 }} />
              <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: 5, color: GOLD_LIGHT }}>
                {eyebrow.toUpperCase()}
              </div>
            </div>
            <div
              style={{
                fontFamily: "Barlow Condensed",
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 1.02,
                textWrap: "balance",
                letterSpacing: 0.5,
                color: "#FFFFFF",
              }}
            >
              {title}
            </div>
            {subtitle ? (
              <div style={{ fontSize: 28, fontWeight: 500, marginTop: 20, color: "rgba(244,241,234,0.78)" }}>
                {subtitle}
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", fontSize: 22, fontWeight: 600, color: PAPER }}>
              We Create Comfort.
              <span style={{ color: GOLD, marginLeft: 14 }}>Since 1999 · Chennai</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: 2,
                color: PAPER,
                padding: "10px 20px",
                borderRadius: 4,
                background: `rgba(31,78,118,0.55)`,
                border: `1px solid ${STEEL}`,
              }}
            >
              delphinassociates.com
            </div>
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: fontList }
  );
}
