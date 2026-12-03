"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

type Variant = "gold" | "light" | "dark" | "outline-light" | "outline-dark";

const base =
  "group relative inline-flex items-center justify-center gap-3 overflow-hidden font-display font-semibold uppercase tracking-[0.18em] text-[13px] sm:text-sm transition-colors duration-500 ease-expo";

const sizes = {
  md: "h-12 sm:h-[3.25rem] pl-6 pr-2",
  lg: "h-14 sm:h-16 pl-7 pr-2.5 text-sm sm:text-[15px]",
};

const variants: Record<Variant, { shell: string; fill: string; hoverText: string; icon: string }> = {
  gold: {
    shell: "bg-gold-metal text-ink",
    fill: "bg-ink",
    hoverText: "group-hover:text-gold-300",
    icon: "bg-ink text-gold-300 group-hover:bg-gold-400 group-hover:text-ink",
  },
  light: {
    shell: "bg-paper text-ink",
    fill: "bg-gold-500",
    hoverText: "group-hover:text-ink",
    icon: "bg-ink text-paper",
  },
  dark: {
    shell: "bg-ink text-paper",
    fill: "bg-gold-500",
    hoverText: "group-hover:text-ink",
    icon: "bg-gold-500 text-ink group-hover:bg-ink group-hover:text-gold-300",
  },
  "outline-light": {
    shell: "border border-paper/30 text-paper",
    fill: "bg-paper",
    hoverText: "group-hover:text-ink",
    icon: "bg-paper/10 text-paper group-hover:bg-ink group-hover:text-paper",
  },
  "outline-dark": {
    shell: "border border-ink/25 text-ink",
    fill: "bg-ink",
    hoverText: "group-hover:text-paper",
    icon: "bg-ink/5 text-ink group-hover:bg-gold-500 group-hover:text-ink",
  },
};

/**
 * Site CTA. A colour fill sweeps up from the bottom on hover and the arrow
 * chip swaps out, so every primary action feels tactile.
 */
export default function Button({
  href,
  children,
  variant = "gold",
  size = "md",
  external = false,
  className = "",
  icon,
  onClick,
  type,
}: {
  href?: string;
  children: ReactNode;
  variant?: Variant;
  size?: keyof typeof sizes;
  external?: boolean;
  className?: string;
  icon?: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const v = variants[variant];
  const inner = (
    <>
      <span className={`absolute inset-0 translate-y-[101%] ${v.fill} transition-transform duration-500 ease-expo group-hover:translate-y-0`} aria-hidden />
      <span className={`relative z-10 transition-colors duration-500 ${v.hoverText}`}>{children}</span>
      <span
        className={`relative z-10 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center overflow-hidden transition-colors duration-500 ${v.icon}`}
        aria-hidden
      >
        {icon ?? (
          <>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-expo group-hover:translate-x-6 group-hover:-translate-y-6" />
            <ArrowUpRight className="absolute h-4 w-4 -translate-x-6 translate-y-6 transition-transform duration-500 ease-expo group-hover:translate-x-0 group-hover:translate-y-0" />
          </>
        )}
      </span>
    </>
  );

  const cls = `${base} ${sizes[size]} ${v.shell} ${className}`;

  if (!href) {
    return (
      <button type={type ?? "button"} onClick={onClick} className={cls}>
        {inner}
      </button>
    );
  }
  if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
    return (
      <a href={href} className={cls} onClick={onClick} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} onClick={onClick}>
      {inner}
    </Link>
  );
}

/** Text link with an animated underline that draws in from the left. */
export function TextLink({ href, children, tone = "light", className = "" }: { href: string; children: ReactNode; tone?: "light" | "dark"; className?: string }) {
  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.2em] ${
        tone === "light" ? "text-paper" : "text-ink"
      } ${className}`}
    >
      <span className="relative">
        {children}
        <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-100 bg-gold-500 transition-transform duration-500 ease-expo group-hover:origin-left group-hover:scale-x-0" />
        <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gold-500 transition-transform delay-200 duration-500 ease-expo group-hover:scale-x-100" />
      </span>
      <ArrowUpRight className="h-4 w-4 text-gold-500 transition-transform duration-500 ease-expo group-hover:translate-x-1 group-hover:-translate-y-1" />
    </Link>
  );
}
