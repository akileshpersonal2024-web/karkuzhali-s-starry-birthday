/**
 * YOUR PHOTOS GO HERE.
 *
 * 1. Put each picture in the public/photos folder (for example public/photos/1.jpg).
 * 2. Set its `src` below, for example: src: "/photos/1.jpg"
 * 3. Change the caption to anything you like.
 *
 * A photo with an empty `src` shows a cute placeholder instead.
 * Add or remove lines to show more or fewer photos.
 */
export type Photo = { src: string; caption: string };

export const PHOTOS: Photo[] = [
  { src: "", caption: "Our first photo together" },
  { src: "", caption: "That one where you look too cute" },
  { src: "", caption: "Food date (obviously)" },
  { src: "", caption: "You laughing at my joke. Rare footage." },
  { src: "", caption: "Our favourite place" },
  { src: "", caption: "A selfie you approved" },
  { src: "", caption: "A selfie you did NOT approve" },
  { src: "", caption: "My favourite picture of you" },
];
