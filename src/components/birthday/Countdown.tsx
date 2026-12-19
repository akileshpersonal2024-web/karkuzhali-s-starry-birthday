import { useEffect, useState } from "react";

import { getBirthdayStatus, HER_NAME, type BirthdayStatus } from "@/lib/birthday";

import { Section } from "./Reveal";

const pad = (n: number) => String(n).padStart(2, "0");

function ordinal(n: number) {
  const tens = n % 100;
  if (tens >= 11 && tens <= 13) return `${n}th`;
  const last = n % 10;
  return `${n}${last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"}`;
}

export function Countdown() {
  // The clock is read only in the browser, so the page looks the same before and after it loads.
  const [status, setStatus] = useState<BirthdayStatus | null>(null);

  useEffect(() => {
    const tick = () => setStatus(getBirthdayStatus(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (status?.isToday) {
    return (
      <Section id="countdown" kicker="The wait is over" title="It's today!">
        <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card/70 p-8 text-center shadow-pop backdrop-blur-sm sm:p-12">
          <p className="animate-bob text-5xl font-bold text-party sm:text-7xl" data-testid="birthday-today">
            Happy {ordinal(status.age)} Birthday!
          </p>
          <p className="mt-6 text-lg text-muted-foreground">
            {HER_NAME}, today the whole sky is yours. Scroll on, birthday girl.
          </p>
        </div>
      </Section>
    );
  }

  const tiles = [
    { label: "Days", value: status ? String(status.days) : "--" },
    { label: "Hours", value: status ? pad(status.hours) : "--" },
    { label: "Minutes", value: status ? pad(status.minutes) : "--" },
    { label: "Seconds", value: status ? pad(status.seconds) : "--" },
  ];

  return (
    <Section
      id="countdown"
      kicker="Tick tock, cutie"
      title="Countdown to your big day"
      intro="Every second brings us closer to 20 December, the day the world got a lot cuter."
    >
      <div className="mx-auto grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4" role="timer" aria-label="Time until the birthday">
        {tiles.map((tile, i) => (
          <div
            key={tile.label}
            className="rounded-3xl border border-border bg-card/70 px-4 py-6 text-center shadow-pop backdrop-blur-sm transition-transform hover:-translate-y-1 hover:rotate-1"
          >
            <p
              className={`text-5xl font-bold tabular-nums sm:text-6xl ${i % 2 === 0 ? "text-primary" : "text-secondary"}`}
              data-testid={`countdown-${tile.label.toLowerCase()}`}
            >
              {tile.value}
            </p>
            <p className="mt-2 text-sm font-medium tracking-widest text-muted-foreground uppercase">{tile.label}</p>
          </div>
        ))}
      </div>
      {status ? (
        <p className="mt-8 text-center font-hand text-2xl text-accent sm:text-3xl">
          Turning {status.age} and still the cutest person I know.
        </p>
      ) : null}
    </Section>
  );
}
