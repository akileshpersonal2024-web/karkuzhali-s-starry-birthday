import { ChevronDown } from "lucide-react";

import { HER_NAME } from "@/lib/birthday";

import { Flower, Star } from "./Doodles";

export function Welcome({ onStart }: { onStart: () => void }) {
  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-5 pt-16 pb-44 text-center">
      <div className="absolute top-10 right-[8%] size-20 rounded-full bg-cream shadow-glow sm:size-28" aria-hidden="true">
        <span className="absolute top-4 left-5 size-4 rounded-full bg-accent/40 sm:size-6" />
        <span className="absolute right-5 bottom-5 size-3 rounded-full bg-accent/40 sm:size-4" />
      </div>
      <Star className="absolute top-[18%] left-[10%] size-8 animate-twinkle text-accent" />
      <Star className="absolute top-[30%] right-[18%] size-5 animate-twinkle text-accent" style={{ animationDelay: "1.2s" }} />

      <p className="animate-pop-in font-hand text-3xl text-accent sm:text-4xl">Psst... this whole place is for you</p>
      <p className="mt-6 animate-pop-in text-xl font-medium tracking-wide text-muted-foreground uppercase" style={{ animationDelay: "0.15s" }}>
        Happy Birthday
      </p>
      <h1 className="mt-2 text-[clamp(3rem,13vw,9rem)] leading-none font-bold" aria-label={HER_NAME}>
        {HER_NAME.split("").map((letter, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="inline-block animate-bob text-party"
            style={{ animationDelay: `${i * 0.12}s` }}
          >
            {letter}
          </span>
        ))}
      </h1>
      <p className="mx-auto mt-6 max-w-xl animate-pop-in text-lg text-pretty text-foreground/90 sm:text-xl" style={{ animationDelay: "0.3s" }}>
        Stars, flowers, far too much food and one very smitten boyfriend are waiting below.
      </p>
      <button
        type="button"
        onClick={onStart}
        className="mt-10 inline-flex animate-pop-in cursor-pointer items-center gap-2 rounded-full bg-primary px-8 py-4 text-lg font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105 hover:-rotate-2 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:scale-95"
        style={{ animationDelay: "0.45s" }}
      >
        Start the party
        <ChevronDown className="size-5 animate-bob" />
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between px-2 sm:px-10" aria-hidden="true">
        <Flower petal="var(--primary)" className="h-32 sm:h-44" />
        <Flower petal="var(--secondary)" className="h-24 sm:h-36" style={{ animationDelay: "0.8s" }} />
        <Flower petal="var(--pink)" className="hidden h-28 sm:block sm:h-40" style={{ animationDelay: "1.6s" }} />
        <Flower petal="var(--secondary)" className="hidden h-24 sm:block sm:h-32" style={{ animationDelay: "0.4s" }} />
        <Flower petal="var(--primary)" className="h-24 sm:h-36" style={{ animationDelay: "1.1s" }} />
        <Flower petal="var(--secondary)" className="h-32 sm:h-44" style={{ animationDelay: "2s" }} />
      </div>
    </section>
  );
}
