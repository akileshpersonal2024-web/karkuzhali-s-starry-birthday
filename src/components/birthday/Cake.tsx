import { useState } from "react";

import { cn } from "@/lib/utils";

import { Section } from "./Reveal";

const CANDLE_COUNT = 5;
const ALL_LIT = Array.from({ length: CANDLE_COUNT }, () => true);
const CANDLE_STRIPES = [
  "repeating-linear-gradient(45deg, var(--primary) 0 6px, var(--cream) 6px 12px)",
  "repeating-linear-gradient(45deg, var(--secondary) 0 6px, var(--cream) 6px 12px)",
] as const;

export function Cake() {
  const [lit, setLit] = useState<boolean[]>(ALL_LIT);
  const litCount = lit.filter(Boolean).length;
  const allOut = litCount === 0;

  const toggle = (index: number) => setLit((value) => value.map((on, i) => (i === index ? !on : on)));

  return (
    <Section
      id="cake"
      kicker="Zero calories, I promise"
      title="Make a wish"
      intro="Tap each candle to blow it out, or take a deep breath and blow them all at once."
    >
      <div className="mx-auto flex max-w-md flex-col items-center">
        <div className="relative flex w-72 flex-col items-center sm:w-80">
          <div className="flex items-end gap-4 sm:gap-5">
            {lit.map((on, i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggle(i)}
                aria-label={on ? `Blow out candle ${i + 1}` : `Light candle ${i + 1}`}
                aria-pressed={!on}
                className="group flex cursor-pointer flex-col items-center rounded-md focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
              >
                <span className="relative flex h-9 w-6 items-end justify-center">
                  {on ? (
                    <span
                      className="h-7 w-4 origin-bottom animate-flicker rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-accent shadow-glow"
                      style={{ animationDelay: `${i * 0.13}s` }}
                    >
                      <span className="absolute inset-x-1 bottom-0.5 h-3 rounded-full bg-primary/70" />
                    </span>
                  ) : (
                    <span className="size-3 animate-smoke rounded-full bg-muted-foreground/70" />
                  )}
                </span>
                <span
                  className={cn("w-3.5 rounded-t-sm transition-transform group-hover:-translate-y-0.5", i % 2 === 0 ? "h-14" : "h-11")}
                  style={{ backgroundImage: CANDLE_STRIPES[i % 2] }}
                />
              </button>
            ))}
          </div>

          <div className="relative h-20 w-52 rounded-t-3xl bg-cream sm:w-56">
            <div className="absolute inset-x-0 top-0 flex justify-between px-1">
              {[10, 6, 9, 5, 8, 6, 10].map((height, i) => (
                <span key={i} className="w-6 rounded-b-full bg-pink" style={{ height: height * 4 }} />
              ))}
            </div>
            <div className="absolute inset-x-0 top-0 h-4 rounded-t-3xl bg-pink" />
          </div>
          <div className="relative h-28 w-72 rounded-t-2xl bg-secondary sm:w-80">
            <div className="absolute inset-x-0 top-0 flex justify-around">
              {[5, 8, 4, 7, 5, 8, 4, 6].map((height, i) => (
                <span key={i} className="w-7 rounded-b-full bg-cream" style={{ height: height * 4 }} />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-6 flex items-center justify-center gap-8">
              <span className="size-3 rounded-full bg-night" />
              <span className="h-3 w-7 rounded-b-full border-b-4 border-night" />
              <span className="size-3 rounded-full bg-night" />
            </div>
            <span className="absolute bottom-4 left-16 size-4 rounded-full bg-pink/80 sm:left-20" />
            <span className="absolute right-16 bottom-4 size-4 rounded-full bg-pink/80 sm:right-20" />
          </div>
          <div className="h-4 w-[115%] rounded-full bg-cream/90 shadow-pop" />
        </div>

        <p className="mt-8 min-h-16 text-center font-hand text-3xl text-accent" aria-live="polite" data-testid="cake-status">
          {allOut
            ? "Wish made! (I hope it involved me. Or biryani.)"
            : `${litCount} ${litCount === 1 ? "candle" : "candles"} still glowing`}
        </p>
        <button
          type="button"
          onClick={() => setLit(allOut ? ALL_LIT : ALL_LIT.map(() => false))}
          className="mt-2 cursor-pointer rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground shadow-pop transition-transform hover:scale-105 hover:rotate-1 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:scale-95"
        >
          {allOut ? "Light them again" : "Blow them all out"}
        </button>
      </div>
    </Section>
  );
}
