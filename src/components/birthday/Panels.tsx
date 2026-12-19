import { ChevronLeft, ChevronRight, Shuffle } from "lucide-react";
import type { ReactNode } from "react";

import { FROM_NAME, HER_NAME, type PartyStatus } from "@/lib/birthday";
import { useJourney } from "@/lib/journey";
import { FINAL_LETTER, GIFT_COUPONS, WISHES } from "@/lib/messages";
import { PHOTOS } from "@/lib/photos";
import { cn } from "@/lib/utils";

import { Heart } from "./Doodles";
import { FoodCards } from "./FoodieCorner";

const pad = (n: number) => String(n).padStart(2, "0");

export function ordinal(n: number) {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  const last = n % 10;
  return `${n}${last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"}`;
}

const pillBase =
  "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:scale-95";
export const pill = {
  red: cn(pillBase, "bg-primary text-primary-foreground shadow-glow"),
  blue: cn(pillBase, "bg-secondary text-secondary-foreground"),
  quiet: cn(pillBase, "border border-border bg-card/80 text-card-foreground"),
};
const roundButton =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden";

function Note({ children }: { children: ReactNode }) {
  return <p className="font-hand text-2xl leading-tight text-accent sm:text-3xl">{children}</p>;
}

export function CountdownPanel({ status, preview }: { status: PartyStatus | null; preview: boolean }) {
  const tiles = [
    { label: "Days", value: status ? String(status.days) : "--" },
    { label: "Hours", value: status ? pad(status.hours) : "--" },
    { label: "Minutes", value: status ? pad(status.minutes) : "--" },
    { label: "Seconds", value: status ? pad(status.seconds) : "--" },
  ];
  return (
    <div className="text-center">
      <div className="mx-auto grid max-w-xl grid-cols-4 gap-2 sm:gap-4" role="timer" aria-label="Time until the birthday">
        {tiles.map((tile, i) => (
          <div key={tile.label} className="rounded-2xl border border-border bg-card/70 px-1 py-3 shadow-pop backdrop-blur-sm sm:py-5">
            <p
              className={cn("text-3xl font-bold tabular-nums sm:text-5xl", i % 2 === 0 ? "text-primary" : "text-secondary")}
              data-testid={`countdown-${tile.label.toLowerCase()}`}
            >
              {tile.value}
            </p>
            <p className="mt-1 text-[0.65rem] font-medium tracking-widest text-muted-foreground uppercase sm:text-xs">
              {tile.label}
            </p>
          </div>
        ))}
      </div>
      <p className="mx-auto mt-5 max-w-md text-pretty text-foreground/90">
        Something is hiding behind this portal, {HER_NAME}. It opens at midnight on 20 December and not one second
        earlier. No peeking.
      </p>
      {preview ? (
        <p className="mt-3 text-sm text-muted-foreground">Preview: this is all she sees until the countdown ends.</p>
      ) : null}
    </div>
  );
}

export function WelcomePanel({ age, onStart }: { age: number; onStart: () => void }) {
  return (
    <div className="text-center">
      <p className="text-sm font-medium tracking-[0.3em] text-muted-foreground uppercase sm:text-base">
        Happy {ordinal(age)} Birthday
      </p>
      <h1 className="mt-1 text-[clamp(2.75rem,12vw,7rem)] leading-none font-bold" aria-label={HER_NAME}>
        {HER_NAME.split("").map((letter, i) => (
          <span key={i} aria-hidden="true" className="inline-block animate-bob text-party" style={{ animationDelay: `${i * 0.12}s` }}>
            {letter}
          </span>
        ))}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-pretty text-foreground/90 sm:text-lg">
        Beyond the ordinary world there is a little place made of stars, flowers and far too much food. It has been
        waiting for you.
      </p>
      <button type="button" onClick={onStart} className={cn(pill.red, "mt-6 px-8 py-4 text-lg")}>
        Start the party
      </button>
    </div>
  );
}

export function GalleryPanel() {
  const photo = useJourney((state) => state.photo);
  const stepPhoto = useJourney((state) => state.stepPhoto);
  const caption = PHOTOS[photo]?.caption ?? "";
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-5">
      <button type="button" onClick={() => stepPhoto(-1)} aria-label="Previous photo" className={cn(roundButton, "border border-border bg-card text-card-foreground")}>
        <ChevronLeft className="size-5" />
      </button>
      <div className="min-w-0 flex-1 text-center" aria-live="polite">
        <Note>{caption}</Note>
        <p className="mt-1 text-sm text-muted-foreground tabular-nums" data-testid="photo-count">
          Photo {photo + 1} of {PHOTOS.length}
        </p>
      </div>
      <button type="button" onClick={() => stepPhoto(1)} aria-label="Next photo" className={cn(roundButton, "bg-primary text-primary-foreground")}>
        <ChevronRight className="size-5" />
      </button>
    </div>
  );
}

export function CakePanel() {
  const candles = useJourney((state) => state.candles);
  const toggleCandle = useJourney((state) => state.toggleCandle);
  const setAllCandles = useJourney((state) => state.setAllCandles);
  const litCount = candles.filter(Boolean).length;
  const allOut = litCount === 0;
  const nextLit = candles.findIndex(Boolean);
  return (
    <div className="text-center">
      <p className="text-muted-foreground">Tap a candle on the cake to blow it out, or take a deep breath.</p>
      <div className="mt-2" aria-live="polite" data-testid="cake-status">
        <Note>
          {allOut
            ? "Wish made! (I hope it involved me. Or biryani.)"
            : `${litCount} ${litCount === 1 ? "candle" : "candles"} still glowing`}
        </Note>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {allOut ? null : (
          <button type="button" onClick={() => toggleCandle(nextLit)} className={pill.blue}>
            Blow out one candle
          </button>
        )}
        <button type="button" onClick={() => setAllCandles(allOut)} className={pill.red}>
          {allOut ? "Light them again" : "Blow them all out"}
        </button>
      </div>
    </div>
  );
}

export function GiftPanel() {
  const open = useJourney((state) => state.giftOpen);
  const toggleGift = useJourney((state) => state.toggleGift);
  return (
    <div className="text-center">
      <Note>{open ? "Ta-da! Three coupons, redeemable with your boyfriend." : "Wrapped with love and questionable ribbon skills."}</Note>
      {open ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {GIFT_COUPONS.map((coupon, i) => (
            <li
              key={coupon.title}
              className="animate-pop-in rounded-2xl border-2 border-dashed border-accent/70 bg-card/80 p-4"
              style={{ animationDelay: `${0.2 + i * 0.15}s` }}
            >
              <p className="text-[0.65rem] font-semibold tracking-[0.25em] text-muted-foreground uppercase">Coupon {i + 1}</p>
              <h3 className="mt-1 font-bold text-primary">{coupon.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{coupon.detail}</p>
            </li>
          ))}
        </ul>
      ) : null}
      <button type="button" onClick={toggleGift} aria-expanded={open} className={cn(open ? pill.quiet : pill.red, "mt-4")}>
        {open ? "Wrap it again" : "Open the gift"}
      </button>
    </div>
  );
}

export function FoodiePanel() {
  return (
    <div>
      <p className="mb-3 text-center text-muted-foreground">Every snack has something to say to you. Tap one to hear it out.</p>
      <FoodCards />
    </div>
  );
}

export function GardenPanel() {
  const total = useJourney((state) => state.plantedTotal);
  const plant = useJourney((state) => state.plant);
  const plantSomewhere = () => {
    const angle = Math.random() * Math.PI * 2;
    const reach = Math.sqrt(Math.random()) * 4.2;
    plant(Math.cos(angle) * reach, Math.sin(angle) * reach);
  };
  return (
    <div className="text-center">
      <p className="text-muted-foreground">Tap anywhere on the island to plant a flower. Fill it up, it's yours.</p>
      <div className="mt-2" aria-live="polite" data-testid="garden-count">
        <Note>
          {total === 0
            ? "No flowers planted yet. The garden is waiting for you."
            : `You've planted ${total} ${total === 1 ? "flower" : "flowers"}. Still not as pretty as you.`}
        </Note>
      </div>
      <button type="button" onClick={plantSomewhere} className={cn(pill.blue, "mt-4")}>
        Plant a flower
      </button>
    </div>
  );
}

export function WishesPanel() {
  const index = useJourney((state) => state.wish);
  const setWish = useJourney((state) => state.setWish);
  const wish = WISHES[index];
  if (!wish) return null;
  const funny = wish.kind === "funny";
  const shuffle = () => {
    let next = index;
    while (next === index && WISHES.length > 1) next = Math.floor(Math.random() * WISHES.length);
    setWish(next);
  };
  return (
    <div>
      <p className="mb-3 text-center text-muted-foreground">Each lantern is carrying a wish. Tap one to read it.</p>
      <article key={index} aria-live="polite" className="animate-pop-in rounded-2xl bg-cream p-5 text-accent-foreground shadow-pop sm:p-6">
        <span
          className={cn(
            "rounded-full px-3 py-1 text-[0.65rem] font-semibold tracking-widest uppercase",
            funny ? "bg-secondary text-secondary-foreground" : "bg-primary text-primary-foreground",
          )}
        >
          {funny ? "Funny one" : "Sweet one"}
        </span>
        <p className="mt-3 font-hand text-2xl leading-snug text-pretty sm:text-3xl" data-testid="wish-text">
          {wish.text}
        </p>
        <p className="mt-2 text-right text-sm font-semibold">with love, {FROM_NAME}</p>
      </article>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" onClick={() => setWish(index - 1)} aria-label="Previous wish" className={cn(roundButton, "border border-border bg-card text-card-foreground")}>
          <ChevronLeft className="size-5" />
        </button>
        <span className="min-w-16 text-center text-sm text-muted-foreground tabular-nums" data-testid="wish-count">
          {index + 1} / {WISHES.length}
        </span>
        <button type="button" onClick={() => setWish(index + 1)} aria-label="Next wish" className={cn(roundButton, "bg-primary text-primary-foreground")}>
          <ChevronRight className="size-5" />
        </button>
        <button type="button" onClick={shuffle} className={cn(pill.blue, "px-4 py-2.5 text-sm")}>
          <Shuffle className="size-4" /> Surprise me
        </button>
      </div>
    </div>
  );
}

export function FinalePanel({ age, onCelebrate }: { age: number; onCelebrate: () => void }) {
  const revealed = useJourney((state) => state.revealed);
  return (
    <div className="text-center">
      {revealed ? (
        <article className="relative animate-pop-in rounded-2xl bg-cream p-6 text-left text-accent-foreground shadow-glow sm:p-8" data-testid="final-letter">
          <Heart className="absolute -top-3 -left-2 size-9 -rotate-12 text-primary" />
          <Heart className="absolute -right-2 -bottom-3 size-9 rotate-12 text-secondary" />
          <p className="text-center text-xs font-semibold tracking-[0.3em] uppercase">Happy {ordinal(age)} Birthday, {HER_NAME}</p>
          <p className="mt-3 font-hand text-3xl font-bold">{FINAL_LETTER.greeting}</p>
          {FINAL_LETTER.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-3 leading-relaxed text-pretty">
              {paragraph}
            </p>
          ))}
          <p className="mt-4 text-xl font-bold text-primary">{FINAL_LETTER.closing}</p>
          <p className="mt-3 text-right font-hand text-2xl">
            Forever yours,
            <br />
            <span className="text-3xl font-bold">{FINAL_LETTER.signature}</span>
          </p>
        </article>
      ) : (
        <Note>Ready? Deep breath. Press the big red button.</Note>
      )}
      <button type="button" onClick={onCelebrate} className={cn(pill.red, "mt-5 px-8 py-4 text-lg")}>
        {revealed ? "More confetti!" : "Open my surprise"}
      </button>
    </div>
  );
}
