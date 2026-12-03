import { Metadata } from "next";
import Button from "@/components/site/Button";

export const metadata: Metadata = {
  title: "Page Not Found - 404",
  description: "The page you are looking for does not exist.",
};

export default function NotFound() {
  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink pt-24 text-paper grain">
      <span
        className="text-stroke-gold pointer-events-none absolute -right-4 bottom-0 select-none font-display text-[42vw] font-bold leading-[0.8] opacity-40"
        aria-hidden
      >
        404
      </span>
      <div className="container-site relative">
        <div className="eyebrow text-gold-400">
          <span className="block h-px w-10 bg-current" aria-hidden />
          Error 404
        </div>
        <h1 className="mt-6 font-display text-6xl font-bold uppercase leading-[0.9] tracking-tight sm:text-8xl">
          This plot
          <br />
          <span className="text-gold-metal">is empty.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-paper/65">The page you&apos;re looking for has moved or was never built. Let&apos;s get you back on site.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button href="/" size="lg">Back to home</Button>
          <Button href="/projects" variant="outline-light" size="lg">See our projects</Button>
        </div>
      </div>
    </section>
  );
}
