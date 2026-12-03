import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { Barlow, Barlow_Condensed, Open_Sans } from "next/font/google";
import "./globals.css";
import EdgeColorSync from "@/components/site/EdgeColorSync";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Analytics } from "@vercel/analytics/next";
import SEOStructuredData from "@/components/SEOStructuredData";
import GA from "@/components/GA";
import VisitorTracking from "@/components/VisitorTracking";
import FloatingChatbot from "@/components/FloatingChatbot";
import { HPOE } from "@/components/HPOE";
import FrontendSecurity from "@/components/FrontendSecurity";
import SmoothScroll from "@/components/site/SmoothScroll";

const body = Barlow({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

// Wide humanist sans matching the lettering in the Delphin logo (wordmark only)
const logo = Open_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-logo",
  display: "swap",
});

const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

// Get base URL safely
const getBaseUrl = () => {
  try {
    if (process.env.NEXT_PUBLIC_SITE_URL) {
      return new URL(process.env.NEXT_PUBLIC_SITE_URL);
    }
    if (process.env.VERCEL_URL) {
      const vercelHost = process.env.VERCEL_URL;
      // Never use vercel.app hosts as canonical; fall back to production domain
      if (!/vercel\.app$/i.test(vercelHost)) {
        return new URL(`https://${vercelHost}`);
      }
    }
  } catch (error) {
    console.error("[Config Error] Invalid NEXT_PUBLIC_SITE_URL or VERCEL_URL fallback triggered.", error);
  }
  return new URL("https://www.delphinassociates.com");
};

export const metadata: Metadata = {
  metadataBase: getBaseUrl(),
  title: {
    default: "Delphin Associates | Civil Construction Company | Chennai, Tamil Nadu",
    template: "%s | Delphin Associates",
  },
  description:
    "Delphin Associates - We Create Comfort. Building Trust Through Quality Since 1999. Leading civil construction company in Chennai, Tamil Nadu, specializing in residential, industrial, commercial, institutional, and church projects. Expert building consultancy and construction services.",
  keywords: [
    "construction company Chennai",
    "civil construction Tamil Nadu",
    "building consultancy Chennai",
    "residential construction Chennai",
    "industrial construction Tamil Nadu",
    "commercial construction Chennai",
    "church buildings construction",
    "institutional buildings",
    "construction services Chennai",
    "building contractors Chennai",
    "civil contractors Tamil Nadu",
    "construction consultancy",
    "project execution services",
    "Madipakkam construction",
    "Chennai builders",
    "construction company since 1999",
  ],
  authors: [{ name: "Delphin Associates" }],
  creator: "Delphin Associates",
  publisher: "Delphin Associates",
  // Off: mobile Safari otherwise wraps numbers (e.g. bank A/C numbers) in tel: links
  // before React hydrates, which breaks hydration. Real phone/email links are explicit.
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: "Delphin Associates",
    title: "Delphin Associates | Civil Construction Company | Chennai, Tamil Nadu",
    description:
      "We Create Comfort. Building Trust Through Quality Since 1999. Leading civil construction company in Chennai, Tamil Nadu, specializing in residential, industrial, commercial, institutional, and church projects.",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Delphin Associates - Civil Construction Company",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Delphin Associates | Civil Construction Company | Chennai",
    description:
      "We Create Comfort. Building Trust Through Quality Since 1999. Leading civil construction company in Chennai, Tamil Nadu.",
    images: ["/og-image.jpg"],
    creator: "@delphin75358",
  },
  applicationName: "Delphin Associates",
  verification: {
    other: {
      "msvalidate.01": "C63DE252D84E4F2847C50CE603ADB4B6",
      "breachme-verify": "breachme-verify=f3a218e7e6b32ebf2b4518ebb1c5904a",
    },
  },
  other: {
    // Classic local-SEO geo tags (Bing/local aggregators still read these)
    "geo.region": "IN-TN",
    "geo.placename": "Madipakkam, Chennai",
    "geo.position": "12.958168;80.203867",
    ICBM: "12.958168, 80.203867",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico?v=3", sizes: "any" },
      { url: "/favicon 48 x 48.png?v=3", type: "image/png", sizes: "48x48" },
      { url: "/favicon 64 x 64.png?v=3", type: "image/png", sizes: "64x64" },
      { url: "/favicon 128 x 128.png?v=3", type: "image/png", sizes: "128x128" },
    ],
    shortcut: "/favicon.ico?v=3",
    apple: [
      { url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" },
    ],
  },
  category: "Construction",
  classification: "Business",
};

// viewport-fit=cover lets the page draw behind the iPhone status bar and Safari's
// toolbars (iOS 26 otherwise paints them as solid black bars). Fixed UI pads itself
// with env(safe-area-inset-*) so nothing sits under the notch or home indicator.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#05090E",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // suppressHydrationWarning: the inline script below adds a class to <html> before React loads
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Mobile Safari detection (iPhone + iPad, not Chrome/Firefox/Edge/in-app browsers on iOS).
            Runs before first paint; used by the status-bar tint strips (EdgeColorSync). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var u=navigator.userAgent,d=document.documentElement,ios=/iP(hone|od|ad)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1),other=/CriOS|FxiOS|EdgiOS|OPiOS|OPT[/]|YaBrowser|DuckDuckGo|GSA[/]|FBAN|FBAV|Instagram|Line[/]|Twitter|LinkedInApp|Snapchat|WhatsApp|Pinterest/.test(u);if(ios&&/Version[/][0-9.]+.*Safari[/]/.test(u)&&!other)d.classList.add('ios-safari')})()",
          }}
        />
        {/* Fail-safe: animated reveals render hidden on the server and are
            opened by JavaScript. If the app never hydrates (old iOS Safari,
            blocked/failed scripts), un-hide everything after 4s. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "setTimeout(function(){if(!window.__daHydrated)document.documentElement.classList.add('reveal-fallback')},4000)",
          }}
        />
        <noscript>
          <style>{"[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important;-webkit-clip-path:none!important}"}</style>
        </noscript>
      </head>
      <body
        className={`${body.variable} ${display.variable} ${logo.variable} bg-ink font-sans text-paper antialiased`}
      >
        <HPOE>
          <SEOStructuredData type="Organization" />
          <SEOStructuredData type="WebSite" />
          <script
            id="site-navigation-schema"
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": "Main Navigation",
                "itemListElement": [
                  { "@type": "SiteNavigationElement", "position": 1, "name": "Home", "url": "https://www.delphinassociates.com/" },
                  { "@type": "SiteNavigationElement", "position": 2, "name": "About Us", "url": "https://www.delphinassociates.com/about" },
                  { "@type": "SiteNavigationElement", "position": 3, "name": "Services", "url": "https://www.delphinassociates.com/services" },
                  { "@type": "SiteNavigationElement", "position": 4, "name": "Projects", "url": "https://www.delphinassociates.com/projects" },
                  { "@type": "SiteNavigationElement", "position": 5, "name": "Team", "url": "https://www.delphinassociates.com/team" },
                  { "@type": "SiteNavigationElement", "position": 6, "name": "Contact", "url": "https://www.delphinassociates.com/contact" }
                ]
              })
            }}
          />
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-2JT8PG47WJ"
            strategy="afterInteractive"
          />
          <Script 
            id="ga-gtag" 
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-2JT8PG47WJ');
              `,
            }}
          />
          <Script 
            id="ms-clarity" 
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(c,l,a,r,i,t,y){
                  c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                  t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                  y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "u4ed5jx0fg");
              `,
            }}
          />
          <Script
            id="device-detector-script"
            src="https://cdn.jsdelivr.net/npm/device-detector-js@2.2.10/dist/device-detector.min.js"
            strategy="afterInteractive"
          />
          <Suspense fallback={null}>
            <GA />
          </Suspense>
          <VisitorTracking />
          <SmoothScroll />
          <EdgeColorSync />
          <Header />
          <main className="min-h-[100dvh]">{children}</main>
          <FloatingChatbot />
          <Footer />
          <Analytics />
          <FrontendSecurity />
        </HPOE>
      </body>
    </html>
  );
}

