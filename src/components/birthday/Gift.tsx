import { useState, type CSSProperties } from "react";

import { GIFT_COUPONS } from "@/lib/messages";
import { cn } from "@/lib/utils";

import { Heart, Star } from "./Doodles";
import { Section } from "./Reveal";

const SPARKS = [
  { dx: -110, dy: -120, tone: "text-primary", heart: true },
  { dx: -50, dy: -170, tone: "text-accent", heart: false },
  { dx: 0, dy: -190, tone: "text-pink", heart: true },
  { dx: 55, dy: -165, tone: "text-secondary", heart: false },
  { dx: 115, dy: -115, tone: "text-primary", heart: true },
  { dx: -150, dy: -50, tone: "text-accent", heart: false },
  { dx: 150, dy: -55, tone: "text-accent", heart: false },
];

export function Gift() {
  const [open, setOpen] = useState(false);

  return (
    <Section
      id="gift"
      kicker="No peeking. Okay, peek."
      title="A gift, just for you"
      intro="It has been wrapped with love and questionable ribbon skills."
    >
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Wrap the gift again" : "Open the gift"}
          aria-expanded={open}
          className={cn(
            "relative h-60 w-56 cursor-pointer rounded-2xl focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
            !open && "animate-wiggle",
          )}
        >
          {open
            ? SPARKS.map((spark, i) => {
                const Icon = spark.heart ? Heart : Star;
                return (
                  <Icon
                    key={i}
                    className={cn("absolute top-1/2 left-1/2 size-7 animate-burst", spark.tone)}
                    style={{ "--dx": `${spark.dx}px`, "--dy": `${spark.dy}px`, animationDelay: `${i * 0.05}s` } as CSSProperties}
                  />
                );
              })
            : null}
          <span
            className={cn(
              "absolute inset-x-[-10px] top-14 z-10 block h-12 rounded-xl bg-primary shadow-pop transition-all duration-700 ease-out",
              open && "-translate-y-28 translate-x-10 rotate-[24deg]",
            )}
          >
            <span className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2 bg-accent" />
            <span className="absolute -top-8 left-1/2 size-10 -translate-x-[95%] rotate-[-20deg] rounded-full border-[7px] border-accent" />
            <span className="absolute -top-8 left-1/2 size-10 -translate-x-[5%] rotate-[20deg] rounded-full border-[7px] border-accent" />
          </span>
          <span className="absolute inset-x-0 bottom-0 block h-36 overflow-hidden rounded-b-2xl bg-secondary shadow-pop">
            <span className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2 bg-accent" />
            <span className="absolute bottom-10 left-8 size-2.5 rounded-full bg-night" />
            <span className="absolute right-8 bottom-10 size-2.5 rounded-full bg-night" />
          </span>
        </button>
        <p className="mt-6 font-hand text-2xl text-accent">
          {open ? "Ta-da! Three coupons, redeemable with your boyfriend." : "Tap the box to unwrap it"}
        </p>

        {open ? (
          <ul className="mt-8 grid w-full max-w-4xl gap-5 sm:grid-cols-3">
            {GIFT_COUPONS.map((coupon, i) => (
              <li
                key={coupon.title}
                className="animate-pop-in rounded-3xl border-2 border-dashed border-accent/70 bg-card/80 p-6 text-center shadow-pop backdrop-blur-sm"
                style={{ animationDelay: `${0.25 + i * 0.18}s` }}
              >
                <p className="text-xs font-semibold tracking-[0.25em] text-muted-foreground uppercase">Coupon {i + 1}</p>
                <h3 className="mt-2 text-xl font-bold text-primary">{coupon.title}</h3>
                <p className="mt-2 text-muted-foreground">{coupon.detail}</p>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Section>
  );
}
