import { useState, type ReactNode } from "react";

import { FOOD_NOTES, type FoodNote } from "@/lib/messages";
import { cn } from "@/lib/utils";

import { Section } from "./Reveal";

function Face({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <circle cx={x - 9} cy={y} r="2.600" fill="var(--night)" />
      <circle cx={x + 9} cy={y} r="2.600" fill="var(--night)" />
      <path d={`M${x - 5} ${y + 5} Q${x} ${y + 10} ${x + 5} ${y + 5}`} stroke="var(--night)" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx={x - 15} cy={y + 5} r="3" fill="var(--pink)" opacity="0.800" />
      <circle cx={x + 15} cy={y + 5} r="3" fill="var(--pink)" opacity="0.800" />
    </g>
  );
}

const FOOD_ART: Record<FoodNote["id"], ReactNode> = {
  pizza: (
    <>
      <path d="M12 26 Q50 8 88 26 L50 94 Z" fill="var(--accent)" />
      <path d="M12 26 Q50 8 88 26" stroke="var(--crust)" strokeWidth="11" fill="none" strokeLinecap="round" />
      <circle cx="33" cy="40" r="5" fill="var(--primary)" />
      <circle cx="66" cy="42" r="5" fill="var(--primary)" />
      <circle cx="50" cy="76" r="4.500" fill="var(--primary)" />
      <Face x={50} y={52} />
    </>
  ),
  donut: (
    <>
      <circle cx="50" cy="52" r="38" fill="var(--crust)" />
      <path d="M14 48 Q16 16 50 14 Q84 16 86 48 Q80 60 72 52 Q64 66 54 56 Q44 68 36 56 Q26 64 14 48Z" fill="var(--pink)" />
      <circle cx="50" cy="40" r="8" fill="var(--card)" />
      <rect x="26" y="30" width="7" height="2.500" rx="1.200" fill="var(--secondary)" transform="rotate(30 29 31)" />
      <rect x="66" y="28" width="7" height="2.500" rx="1.200" fill="var(--accent)" transform="rotate(-25 69 29)" />
      <rect x="44" y="20" width="7" height="2.500" rx="1.200" fill="var(--cream)" />
      <rect x="70" y="42" width="7" height="2.500" rx="1.200" fill="var(--secondary)" transform="rotate(60 73 43)" />
      <Face x={50} y={70} />
    </>
  ),
  icecream: (
    <>
      <path d="M32 52 L68 52 L50 96 Z" fill="var(--crust)" />
      <path d="M38 62 L60 62 M43 74 L57 74" stroke="var(--choco)" strokeWidth="1.500" opacity="0.500" />
      <circle cx="50" cy="38" r="24" fill="var(--pink)" />
      <path d="M27 46 Q32 58 40 50 Q46 60 54 50 Q62 60 73 46Z" fill="var(--pink)" />
      <circle cx="50" cy="12" r="5" fill="var(--primary)" />
      <Face x={50} y={36} />
    </>
  ),
  boba: (
    <>
      <rect x="58" y="4" width="6" height="40" rx="3" fill="var(--primary)" transform="rotate(12 61 24)" />
      <path d="M24 30 H76 L69 92 Q50 98 31 92 Z" fill="var(--cream)" />
      <path d="M27 54 H73 L69 92 Q50 98 31 92 Z" fill="var(--crust)" />
      <rect x="20" y="24" width="60" height="9" rx="4.500" fill="var(--secondary)" />
      {[36, 48, 60, 42, 55, 66].map((cx, i) => (
        <circle key={i} cx={cx} cy={i < 3 ? 86 : 78} r="4" fill="var(--choco)" />
      ))}
      <Face x={50} y={62} />
    </>
  ),
  burger: (
    <>
      <path d="M14 46 Q14 14 50 14 Q86 14 86 46 Z" fill="var(--crust)" />
      <ellipse cx="38" cy="26" rx="2.500" ry="1.500" fill="var(--cream)" />
      <ellipse cx="54" cy="22" rx="2.500" ry="1.500" fill="var(--cream)" />
      <ellipse cx="66" cy="30" rx="2.500" ry="1.500" fill="var(--cream)" />
      <path d="M10 50 Q20 58 30 50 Q40 58 50 50 Q60 58 70 50 Q80 58 90 50 L90 46 L10 46 Z" fill="var(--leaf)" />
      <path d="M14 54 H86 L74 64 L66 56 H14 Z" fill="var(--accent)" />
      <rect x="12" y="58" width="76" height="14" rx="7" fill="var(--choco)" />
      <path d="M14 74 H86 Q86 90 72 90 H28 Q14 90 14 74 Z" fill="var(--crust)" />
      <Face x={50} y={36} />
    </>
  ),
  cupcake: (
    <>
      <path d="M26 58 H74 L68 94 H32 Z" fill="var(--secondary)" />
      <path d="M36 58 L39 94 M50 58 V94 M64 58 L61 94" stroke="var(--cream)" strokeWidth="2" opacity="0.600" />
      <path d="M20 58 Q16 42 32 40 Q28 24 46 24 Q50 12 60 22 Q76 22 70 40 Q86 44 80 58 Z" fill="var(--cream)" />
      <circle cx="54" cy="13" r="6" fill="var(--primary)" />
      <Face x={50} y={44} />
    </>
  ),
};

function FoodCard({ note }: { note: FoodNote }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <li className="flip-scene h-64">
      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={flipped ? `${note.name}: ${note.message}` : `${note.name}. ${note.front}`}
        className={cn(
          "group relative block size-full cursor-pointer rounded-3xl flip-inner focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
          flipped && "flip-back",
        )}
      >
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-3xl border border-border bg-card/80 p-5 shadow-pop flip-face">
          <svg viewBox="0 0 100 100" className="size-28 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6" aria-hidden="true">
            {FOOD_ART[note.id]}
          </svg>
          <span className="text-lg font-semibold">{note.name}</span>
          <span className="font-hand text-xl text-accent">{note.front}</span>
        </span>
        <span className="absolute inset-0 flex items-center justify-center rounded-3xl bg-primary p-6 text-center text-lg font-medium text-pretty text-primary-foreground shadow-pop flip-face flip-back">
          {note.message}
        </span>
      </button>
    </li>
  );
}

export function FoodieCorner() {
  return (
    <Section
      id="foodie"
      kicker="For my favourite foodie"
      title="The foodie corner"
      intro="Every snack here has something to say to you. Tap one to hear it out."
    >
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FOOD_NOTES.map((note) => (
          <FoodCard key={note.id} note={note} />
        ))}
      </ul>
    </Section>
  );
}
