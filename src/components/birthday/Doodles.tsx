import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

export function Heart({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M12 21s-7.5-4.7-10-9.6C.4 8 2.2 4 6 4c2.2 0 3.9 1.2 6 3.6C14.100 5.2 15.800 4 18 4c3.800 0 5.600 4 4 7.400C19.500 16.300 12 21 12 21z" />
    </svg>
  );
}

export function Star({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" className={className} style={style} fill="currentColor" aria-hidden="true">
      <path d="M12 1.500l2.600 7.100 7.400.300-5.800 4.700 2 7.200L12 16.700 5.800 20.800l2-7.200L2 8.900l7.400-.300z" />
    </svg>
  );
}

const PETAL_ANGLES = [0, 60, 120, 180, 240, 300];

/** A little flower on a stem. `petal` is a CSS colour, normally a design token. */
export function Flower({
  petal = "var(--primary)",
  className,
  style,
  sway = true,
}: {
  petal?: string;
  className?: string;
  style?: CSSProperties;
  sway?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 80 160"
      className={cn("origin-bottom", sway && "animate-sway", className)}
      style={style}
      aria-hidden="true"
    >
      <path d="M40 60 C 36 95, 44 120, 40 160" stroke="var(--leaf)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M40 112 C 20 104, 12 88, 14 80 C 28 82, 38 96, 40 112z" fill="var(--leaf)" />
      <path d="M41 128 C 60 122, 68 108, 67 98 C 53 100, 43 112, 41 128z" fill="var(--leaf)" />
      {PETAL_ANGLES.map((angle) => (
        <ellipse key={angle} cx="40" cy="20" rx="11" ry="17" fill={petal} transform={`rotate(${angle} 40 40)`} />
      ))}
      <circle cx="40" cy="40" r="11" fill="var(--accent)" />
      <circle cx="36.500" cy="38" r="1.600" fill="var(--night)" />
      <circle cx="43.500" cy="38" r="1.600" fill="var(--night)" />
      <path d="M36 43 Q40 47 44 43" stroke="var(--night)" strokeWidth="1.500" fill="none" strokeLinecap="round" />
    </svg>
  );
}
