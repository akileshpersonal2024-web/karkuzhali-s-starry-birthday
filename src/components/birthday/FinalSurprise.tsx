import { useState } from "react";

import { FINAL_LETTER } from "@/lib/messages";

import { Heart } from "./Doodles";
import { Section } from "./Reveal";

// The confetti library needs plain colour codes; these mirror the red, blue, yellow and cream of the theme.
const CONFETTI_COLORS = ["#ef4444", "#3b82f6", "#facc15", "#fdf6e3", "#f9a8d4"];

async function throwConfetti() {
  const { default: confetti } = await import("canvas-confetti");
  const shared = { colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 60 };
  void confetti({ ...shared, particleCount: 140, spread: 100, origin: { y: 0.65 } });
  window.setTimeout(() => void confetti({ ...shared, particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }), 250);
  window.setTimeout(() => void confetti({ ...shared, particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }), 450);
  window.setTimeout(
    () => void confetti({ ...shared, particleCount: 60, spread: 360, startVelocity: 28, shapes: ["star"], scalar: 1.3, origin: { y: 0.4 } }),
    800,
  );
}

export function FinalSurprise() {
  const [revealed, setRevealed] = useState(false);

  const celebrate = () => {
    setRevealed(true);
    void throwConfetti();
  };

  return (
    <Section
      id="surprise"
      kicker="Saved the best for last"
      title="One last surprise"
      {...(revealed ? {} : { intro: "Ready? Deep breath. Press the big red button." })}
    >
      <div className="flex flex-col items-center">
        {revealed ? (
          <article className="relative w-full max-w-2xl animate-pop-in rounded-3xl bg-cream p-8 text-accent-foreground shadow-glow sm:p-12" data-testid="final-letter">
            <Heart className="absolute -top-5 -left-4 size-12 -rotate-12 text-primary" />
            <Heart className="absolute -right-4 -bottom-5 size-12 rotate-12 text-secondary" />
            <p className="font-hand text-3xl font-bold sm:text-4xl">{FINAL_LETTER.greeting}</p>
            {FINAL_LETTER.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-lg leading-relaxed text-pretty">
                {paragraph}
              </p>
            ))}
            <p className="mt-6 text-2xl font-bold text-primary">{FINAL_LETTER.closing}</p>
            <p className="mt-6 text-right font-hand text-3xl">
              Forever yours,
              <br />
              <span className="text-4xl font-bold">{FINAL_LETTER.signature}</span>
            </p>
          </article>
        ) : null}
        <button
          type="button"
          onClick={celebrate}
          className="mt-10 cursor-pointer rounded-full bg-primary px-10 py-5 text-xl font-bold text-primary-foreground shadow-glow transition-transform hover:scale-105 hover:-rotate-2 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden active:scale-95"
        >
          {revealed ? "More confetti!" : "Open my surprise"}
        </button>
      </div>
    </Section>
  );
}
