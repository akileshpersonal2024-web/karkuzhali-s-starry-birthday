import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";

import { Flower, Heart, Star } from "./Doodles";
import { Section } from "./Reveal";

const PETALS = ["var(--primary)", "var(--secondary)", "var(--pink)", "var(--accent)"] as const;
const MAX_PLANTED = 40;

type Planted = { id: number; x: number; height: number; petal: string };
type Burst = { id: number; x: number; y: number };

const STARTERS: Planted[] = [
  { id: -1, x: 8, height: 120, petal: "var(--primary)" },
  { id: -2, x: 24, height: 90, petal: "var(--secondary)" },
  { id: -3, x: 42, height: 135, petal: "var(--pink)" },
  { id: -4, x: 61, height: 100, petal: "var(--secondary)" },
  { id: -5, x: 78, height: 125, petal: "var(--primary)" },
  { id: -6, x: 92, height: 85, petal: "var(--secondary)" },
];

const BURST_OFFSETS = [
  { dx: -46, dy: -70 },
  { dx: 0, dy: -96 },
  { dx: 46, dy: -70 },
];

export function NightGarden() {
  const [planted, setPlanted] = useState<Planted[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [total, setTotal] = useState(0);
  const nextId = useRef(0);

  const plant = (xPercent: number, yPercent: number) => {
    const id = nextId.current++;
    const flower: Planted = {
      id,
      x: Math.min(96, Math.max(4, xPercent)),
      height: 70 + Math.round(Math.random() * 80),
      petal: PETALS[id % PETALS.length] ?? "var(--primary)",
    };
    setPlanted((list) => [...list, flower].slice(-MAX_PLANTED));
    setBursts((list) => [...list, { id, x: xPercent, y: yPercent }]);
    setTotal((count) => count + 1);
  };

  const onClick = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    plant(((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      plant(5 + Math.random() * 90, 40 + Math.random() * 30);
    }
  };

  return (
    <Section
      id="garden"
      kicker="Stars above, flowers below"
      title="Your midnight garden"
      intro="Tap anywhere in the sky to plant a flower. Fill the whole garden if you like, it's yours."
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Plant a flower in the garden"
        onClick={onClick}
        onKeyDown={onKeyDown}
        className="relative h-[26rem] cursor-pointer overflow-hidden rounded-3xl border border-border bg-linear-to-b from-night via-night/70 to-secondary/30 shadow-pop select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden sm:h-[30rem]"
      >
        <div className="absolute top-8 left-8 size-16 rounded-full bg-cream shadow-glow sm:size-20" />
        {[
          { left: "22%", top: "18%", size: 18, delay: 0 },
          { left: "48%", top: "10%", size: 26, delay: 0.8 },
          { left: "70%", top: "24%", size: 16, delay: 1.6 },
          { left: "88%", top: "12%", size: 22, delay: 0.4 },
          { left: "36%", top: "34%", size: 14, delay: 2.1 },
          { left: "60%", top: "42%", size: 12, delay: 1.2 },
        ].map((star, i) => (
          <Star
            key={i}
            className="absolute animate-twinkle text-accent"
            style={{ left: star.left, top: star.top, width: star.size, height: star.size, animationDelay: `${star.delay}s` }}
          />
        ))}

        {bursts.map((burst) =>
          BURST_OFFSETS.map((offset, i) => (
            <Heart
              key={`${burst.id}-${i}`}
              className="pointer-events-none absolute size-6 animate-burst text-primary"
              style={{ left: `${burst.x}%`, top: `${burst.y}%`, "--dx": `${offset.dx}px`, "--dy": `${offset.dy}px` } as CSSProperties}
              {...(i === 0
                ? { onAnimationEnd: () => setBursts((list) => list.filter((item) => item.id !== burst.id)) }
                : {})}
            />
          )),
        )}

        <div className="absolute inset-x-0 bottom-0 h-10 rounded-t-[50%] bg-leaf/50" />
        {[...STARTERS, ...planted].map((flower) => (
          <div
            key={flower.id}
            className="pointer-events-none absolute bottom-2 origin-bottom -translate-x-1/2 animate-grow"
            style={{ left: `${flower.x}%`, height: flower.height }}
          >
            <Flower petal={flower.petal} className="h-full" style={{ animationDelay: `${(Math.abs(flower.id) % 5) * 0.4}s` }} />
          </div>
        ))}
      </div>
      <p className="mt-6 text-center font-hand text-2xl text-accent" aria-live="polite" data-testid="garden-count">
        {total === 0
          ? "No flowers planted yet. The garden is waiting for you."
          : `You've planted ${total} ${total === 1 ? "flower" : "flowers"}. Still not as pretty as you.`}
      </p>
    </Section>
  );
}
