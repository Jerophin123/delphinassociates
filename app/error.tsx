"use client";

import { useEffect } from "react";
import Button from "@/components/site/Button";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink pt-24 text-paper">
      <div className="container-site">
        <div className="eyebrow text-gold-400">
          <span className="block h-px w-10 bg-current" aria-hidden />
          Something went wrong
        </div>
        <h1 className="mt-6 font-display text-6xl font-bold uppercase leading-[0.9] tracking-tight sm:text-8xl">
          Work stopped
          <br />
          <span className="text-gold-metal">on this page.</span>
        </h1>
        <p className="mt-6 max-w-md text-lg text-paper/65">An unexpected error occurred. Please try again, or head back to the home page.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Button onClick={() => reset()} size="lg">Try again</Button>
          <Button href="/" variant="outline-light" size="lg">Back to home</Button>
        </div>
      </div>
    </section>
  );
}
