import Image from "next/image";

/**
 * The DEL badge (public/logo-del.png) with the full company name beside it,
 * since the badge itself only carries "DEL".
 * `tone` sets the wordmark colour for dark or light backgrounds.
 */
export default function BrandLogo({
  size = "md",
  tone = "dark",
  priority = false,
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  tone?: "dark" | "light";
  priority?: boolean;
  className?: string;
}) {
  const badge = size === "lg" ? "h-20 w-20" : size === "sm" ? "h-11 w-11" : "h-12 w-12 sm:h-14 sm:w-14 lg:h-16 lg:w-16";
  const name = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg sm:text-xl lg:text-[22px]";
  const sub = size === "lg" ? "text-[11px]" : "text-[9px] sm:text-[10px]";

  return (
    <span className={`flex items-center gap-3 ${className}`}>
      <Image
        src="/logo-del.png"
        alt="Delphin Associates logo"
        width={1024}
        height={1024}
        priority={priority}
        sizes={size === "lg" ? "80px" : "64px"}
        className={`${badge} shrink-0 drop-shadow-[0_2px_10px_rgba(231,174,48,0.25)]`}
      />
      <span className="flex flex-col leading-none">
        <span className={`font-logo font-bold uppercase tracking-[0.18em] ${name} ${tone === "light" ? "text-ink" : "text-paper"}`}>Delphin</span>
        <span className={`mt-1.5 font-display font-semibold uppercase tracking-[0.42em] ${sub} ${tone === "light" ? "text-gold-700" : "text-gold-400"}`}>
          Associates
        </span>
      </span>
    </span>
  );
}
