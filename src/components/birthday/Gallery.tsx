import { Camera, ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PHOTOS, type Photo } from "@/lib/photos";
import { cn } from "@/lib/utils";

import { Section } from "./Reveal";

const TILTS = ["-rotate-3", "rotate-2", "-rotate-1", "rotate-3", "rotate-1", "-rotate-2"] as const;

function PhotoFrame({ photo, index, large = false }: { photo: Photo; index: number; large?: boolean }) {
  if (photo.src) {
    return (
      <img
        src={photo.src}
        alt={photo.caption}
        loading="lazy"
        className={cn("w-full rounded-lg object-cover", large ? "max-h-[65vh] object-contain" : "aspect-square")}
      />
    );
  }
  return (
    <div
      className={cn(
        "flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-secondary/60 bg-muted text-muted-foreground",
        large ? "aspect-4/3" : "aspect-square",
      )}
    >
      <Camera className={large ? "size-12" : "size-8"} />
      <span className="text-sm font-medium">Photo {index + 1} goes here</span>
    </div>
  );
}

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null);
  const current = open === null ? undefined : PHOTOS[open];
  const step = (by: number) =>
    setOpen((value) => (value === null ? value : (value + by + PHOTOS.length) % PHOTOS.length));

  return (
    <Section
      id="gallery"
      kicker="Exhibit A: us"
      title="Our little photo wall"
      intro="Proof that we are, in fact, unreasonably cute together. Tap a photo to see it bigger."
    >
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        {PHOTOS.map((photo, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open photo ${i + 1}: ${photo.caption}`}
              className={cn(
                "block w-full cursor-pointer rounded-xl bg-cream p-2.5 pb-3 text-left shadow-pop transition-transform duration-300 hover:z-10 hover:scale-105 hover:rotate-0 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden",
                TILTS[i % TILTS.length],
              )}
            >
              <PhotoFrame photo={photo} index={i} />
              <span className="mt-2 block min-h-12 text-center font-hand text-xl leading-tight text-accent-foreground">
                {photo.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="max-w-2xl border-border bg-card">
          {current && open !== null ? (
            <>
              <DialogTitle className="font-hand text-3xl font-bold text-accent">{current.caption}</DialogTitle>
              <DialogDescription>
                Photo {open + 1} of {PHOTOS.length}
              </DialogDescription>
              <PhotoFrame photo={current} index={open} large />
              <div className="flex justify-between gap-3">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground transition-transform hover:scale-105"
                >
                  <ChevronLeft className="size-4" /> Previous
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-105"
                >
                  Next <ChevronRight className="size-4" />
                </button>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </Section>
  );
}
