import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";

export function MusicButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Pause music" : "Play music"}
      aria-pressed={playing}
      className="pointer-events-auto flex h-11 cursor-pointer items-center gap-2 rounded-full border border-border bg-card/80 pr-3 pl-1.5 text-sm font-medium text-card-foreground shadow-pop backdrop-blur-md transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
    >
      <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-0.5" />}
      </span>
      <span className="flex h-4 items-end gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn("h-full w-1 origin-bottom rounded-full bg-accent", playing ? "animate-eq" : "scale-y-[0.3]")}
            style={{ animationDelay: `${bar * 0.15}s` }}
          />
        ))}
      </span>
    </button>
  );
}
