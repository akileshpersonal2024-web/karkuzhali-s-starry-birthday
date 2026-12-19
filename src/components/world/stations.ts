export type Vec3 = [number, number, number];

/**
 * Colours of the 3D world. three.js cannot read the CSS theme, so these mirror the
 * night blue, red, blue, star yellow, cream and pink defined in src/styles.css.
 */
export const COLORS = {
  night: "#060a22",
  red: "#f0414e",
  blue: "#2f86e6",
  gold: "#ffd166",
  cream: "#fff1d0",
  pink: "#ff9ec4",
  leaf: "#3fbf6f",
  rock: "#3a3566",
  crust: "#d9a05b",
} as const;

/** Where each page lives in the world: its centre, and where the camera sits and looks, relative to it. */
export const STATIONS: { center: Vec3; cam: Vec3; look: Vec3 }[] = [
  { center: [0, 2, 0], cam: [0, 0, 11], look: [0, -1.4, 0] },
  { center: [0, 0, -60], cam: [0, 2, 13], look: [0, 1.2, 0] },
  { center: [8, 3, -120], cam: [0, 0.6, 13.5], look: [0, -1.3, 0] },
  { center: [-6, 1, -180], cam: [0, 3.8, 11.5], look: [0, -0.5, 0] },
  { center: [7, 2, -240], cam: [0, 2.8, 13], look: [0, -1.4, 0] },
  { center: [-8, 4, -300], cam: [0, 0.2, 9.5], look: [0, -2.4, 0] },
  { center: [5, 0, -360], cam: [0, 4.6, 11], look: [0, -0.4, 0] },
  { center: [-5, 3, -420], cam: [0, 0, 11], look: [0, -1.6, 0] },
  { center: [0, 2, -480], cam: [0, 2, 15], look: [0, 0.6, 0] },
];
