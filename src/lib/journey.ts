import { create } from "zustand";

import { WISHES } from "./messages";
import { PHOTOS } from "./photos";

/** The pages of the journey, in the order they are revealed. Page 0 is the locked countdown. */
export const CHAPTERS = [
  { id: "countdown", title: "The countdown", kicker: "Tick tock, cutie" },
  { id: "welcome", title: "The world between stars", kicker: "Psst... this whole place is for you" },
  { id: "gallery", title: "The memory gallery", kicker: "Exhibit A: us" },
  { id: "cake", title: "Make a wish", kicker: "Zero calories, I promise" },
  { id: "gift", title: "A gift, just for you", kicker: "No peeking. Okay, peek." },
  { id: "foodie", title: "The foodie corner", kicker: "For my favourite foodie" },
  { id: "garden", title: "Your midnight garden", kicker: "Stars above, flowers below" },
  { id: "wishes", title: "Lanterns full of wishes", kicker: "Half sweet, half silly" },
  { id: "surprise", title: "One last surprise", kicker: "Saved the best for last" },
] as const;

export const LAST_STEP = CHAPTERS.length - 1;
export const CANDLE_COUNT = 5;
export const GARDEN_RADIUS = 4.6;
const MAX_PLANTED = 40;
const FLOWER_COLORS = ["red", "blue", "pink", "gold"] as const;

export type FlowerColor = (typeof FLOWER_COLORS)[number];
export type PlantedFlower = { id: number; x: number; z: number; color: FlowerColor; height: number };

type JourneyState = {
  step: number;
  /** The furthest page reached so far; later pages stay locked. */
  maxSeen: number;
  /** True once the countdown has ended (or the preview code was used). */
  unlocked: boolean;
  sceneReady: boolean;
  reducedMotion: boolean;
  photo: number;
  candles: boolean[];
  giftOpen: boolean;
  planted: PlantedFlower[];
  plantedTotal: number;
  wish: number;
  revealed: boolean;
  goTo: (step: number) => void;
  stepPhoto: (by: number) => void;
  setPhoto: (index: number) => void;
  toggleCandle: (index: number) => void;
  setAllCandles: (lit: boolean) => void;
  toggleGift: () => void;
  plant: (x: number, z: number) => void;
  setWish: (index: number) => void;
  reveal: () => void;
};

const wrap = (value: number, length: number) => ((value % length) + length) % length;

export const useJourney = create<JourneyState>((set) => ({
  step: 0,
  maxSeen: 0,
  unlocked: false,
  sceneReady: false,
  reducedMotion: false,
  photo: 0,
  candles: Array.from({ length: CANDLE_COUNT }, () => true),
  giftOpen: false,
  planted: [],
  plantedTotal: 0,
  wish: 0,
  revealed: false,
  goTo: (step) =>
    set((state) => {
      const next = Math.min(LAST_STEP, Math.max(0, step));
      return { step: next, maxSeen: Math.max(state.maxSeen, next) };
    }),
  stepPhoto: (by) => set((state) => ({ photo: wrap(state.photo + by, PHOTOS.length) })),
  setPhoto: (index) => set({ photo: wrap(index, PHOTOS.length) }),
  toggleCandle: (index) => set((state) => ({ candles: state.candles.map((lit, i) => (i === index ? !lit : lit)) })),
  setAllCandles: (lit) => set({ candles: Array.from({ length: CANDLE_COUNT }, () => lit) }),
  toggleGift: () => set((state) => ({ giftOpen: !state.giftOpen })),
  plant: (x, z) =>
    set((state) => {
      const distance = Math.hypot(x, z);
      const scale = distance > GARDEN_RADIUS ? GARDEN_RADIUS / distance : 1;
      const id = state.plantedTotal;
      const flower: PlantedFlower = {
        id,
        x: x * scale,
        z: z * scale,
        color: FLOWER_COLORS[id % FLOWER_COLORS.length] ?? "red",
        height: 0.9 + ((id * 37) % 10) / 10,
      };
      return { planted: [...state.planted, flower].slice(-MAX_PLANTED), plantedTotal: id + 1 };
    }),
  setWish: (index) => set({ wish: wrap(index, WISHES.length) }),
  reveal: () => set({ revealed: true }),
}));
