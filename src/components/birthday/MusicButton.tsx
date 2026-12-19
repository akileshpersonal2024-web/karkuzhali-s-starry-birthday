import { Pause, Play } from "lucide-react";

import { cn } from "@/lib/utils";

export function MusicButton({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Pause music" : "Play music"}
      aria-pressed={playing}
      className="fixed right-4 bottom-4 z-40 flex cursor-pointer items-center gap-3 rounded-full border border-border bg-card/90 py-2 pr-4 pl-2 text-sm font-medium text-card-foreground shadow-pop backdrop-blur-md transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden sm:right-6 sm:bottom-6"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
        {playing ? <Pause className="size-5" /> : <Play className="size-5 translate-x-0.5" />}
      </span>
      <span className="flex h-5 items-end gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={cn("h-full w-1 origin-bottom rounded-full bg-accent", playing ? "animate-eq" : "scale-y-[0.3]")}
            style={{ animationDelay: `${bar * 0.15}s` }}
          />
        ))}
      </span>
      <span>{playing ? "Music on" : "Play music"}</span>
    </button>
  );
}
