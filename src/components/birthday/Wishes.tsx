import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import { useState } from "react";

import { FROM_NAME } from "@/lib/birthday";
import { WISHES } from "@/lib/messages";
import { cn } from "@/lib/utils";

import { Section } from "./Reveal";

export function Wishes() {
  const [index, setIndex] = useState(0);
  const wish = WISHES[index];
  const go = (next: number) => setIndex((next + WISHES.length) % WISHES.length);
  const shuffle = () => {
    let next = index;
    while (next === index && WISHES.length > 1) next = Math.floor(Math.random() * WISHES.length);
    setIndex(next);
  };

  if (!wish) return null;
  const funny = wish.kind === "funny";

  return (
    <Section
      id="wishes"
      kicker="Half sweet, half silly"
      title="Wishes for the birthday girl"
      intro="A stack of things I wanted to tell you. Some will make you melt, some will make you roll your eyes."
    >
      <div className="mx-auto max-w-2xl">
        <div className="relative">
          <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-3 rounded-3xl bg-secondary/50" aria-hidden="true" />
          <div className="absolute inset-0 -translate-x-2 translate-y-2 -rotate-2 rounded-3xl bg-primary/50" aria-hidden="true" />
          <article
            key={index}
            aria-live="polite"
            className="relative flex min-h-72 animate-pop-in flex-col justify-between rounded-3xl bg-cream p-8 text-accent-foreground shadow-pop sm:p-10"
          >
            <span
              className={cn(
                "self-start rounded-full px-3 py-1 text-xs font-semibold tracking-widest uppercase",
                funny ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground",
              )}
            >
              {funny ? "Funny one" : "Sweet one"}
            </span>
            <p className="my-6 font-hand text-3xl leading-snug text-pretty sm:text-4xl" data-testid="wish-text">
              {wish.text}
            </p>
            <p className="text-right font-semibold">with love, {FROM_NAME}</p>
          </article>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous wish"
            className="flex size-12 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-card-foreground transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <ChevronLeft className="size-5" />
          </button>
          <span className="min-w-20 text-center text-muted-foreground tabular-nums" data-testid="wish-count">
            {index + 1} / {WISHES.length}
          </span>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next wish"
            className="flex size-12 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <ChevronRight className="size-5" />
          </button>
          <button
            type="button"
            onClick={shuffle}
            className="ml-2 inline-flex cursor-pointer items-center gap-2 rounded-full bg-secondary px-5 py-3 font-semibold text-secondary-foreground transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
          >
            <Shuffle className="size-4" /> Surprise me
          </button>
        </div>
      </div>
    </Section>
  );
}
