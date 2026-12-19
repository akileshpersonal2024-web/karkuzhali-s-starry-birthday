import { Heart } from "./Doodles";

/** Small seeded generator so the server and the browser draw the same sky. */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number) => Math.round(n * 100) / 100;

const rand = seeded(20122006);
const STARS = Array.from({ length: 110 }, (_, i) => ({
  id: i,
  left: round(rand() * 100),
  top: round(rand() * 100),
  size: round(1 + rand() * 2.6),
  delay: round(rand() * 4),
  duration: round(2.2 + rand() * 3),
}));

const HEART_TONES = ["text-primary", "text-pink", "text-secondary"] as const;
const HEARTS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: round(3 + rand() * 94),
  size: round(14 + rand() * 20),
  delay: round(rand() * 16),
  duration: round(13 + rand() * 9),
  tone: HEART_TONES[i % HEART_TONES.length] ?? "text-primary",
}));

/** Fixed backdrop behind the whole page: twinkling stars, shooting stars and drifting hearts. */
export function StarrySky() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      {STARS.map((star) => (
        <span
          key={star.id}
          className="absolute animate-twinkle rounded-full bg-cream"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}
      <span className="absolute top-[12%] right-[-5%] h-0.5 w-28 animate-shoot rounded-full bg-linear-to-l from-transparent to-cream" />
      <span
        className="absolute top-[38%] right-[-10%] h-0.5 w-20 animate-shoot rounded-full bg-linear-to-l from-transparent to-accent"
        style={{ animationDelay: "3.5s" }}
      />
      {HEARTS.map((heart) => (
        <Heart
          key={heart.id}
          className={`absolute -bottom-10 animate-float-up opacity-0 ${heart.tone}`}
          style={{
            left: `${heart.left}%`,
            width: heart.size,
            height: heart.size,
            animationDelay: `-${heart.delay}s`,
            animationDuration: `${heart.duration}s`,
          }}
        />
      ))}
    </div>
  );
}
