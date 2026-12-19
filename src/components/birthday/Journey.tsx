import { ClientOnly } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Lock, Sparkles, Wind } from "lucide-react";
import { lazy, Suspense, useEffect, useRef, useState } from "react";

import { canEnter, FROM_NAME, getPartyStatus, PREVIEW_CODE, type PartyStatus } from "@/lib/birthday";
import { CHAPTERS, LAST_STEP, useJourney } from "@/lib/journey";
import { cn } from "@/lib/utils";

import { MusicButton } from "./MusicButton";
import {
  CakePanel,
  CountdownPanel,
  FinalePanel,
  FoodiePanel,
  GalleryPanel,
  GardenPanel,
  GiftPanel,
  pill,
  WelcomePanel,
  WishesPanel,
} from "./Panels";
import { StarrySky } from "./StarrySky";

// The 3D world only runs in the browser, so it is loaded separately from the page itself.
const World = lazy(() => import("@/components/world/World"));

const PROGRESS_KEY = "birthday-journey-furthest-page";
// The confetti library needs plain colour codes; these mirror the red, blue, yellow and cream of the theme.
const CONFETTI_COLORS = ["#ef4444", "#3b82f6", "#facc15", "#fdf6e3", "#f9a8d4"];

async function throwConfetti() {
  const { default: confetti } = await import("canvas-confetti");
  const shared = { colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 60 };
  void confetti({ ...shared, particleCount: 140, spread: 100, origin: { y: 0.65 } });
  window.setTimeout(() => void confetti({ ...shared, particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }), 250);
  window.setTimeout(() => void confetti({ ...shared, particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }), 450);
  window.setTimeout(
    () => void confetti({ ...shared, particleCount: 60, spread: 360, startVelocity: 28, shapes: ["star"], scalar: 1.3, origin: { y: 0.4 } }),
    800,
  );
}

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export function Journey({ previewCode }: { previewCode?: string }) {
  const isPreview = previewCode === PREVIEW_CODE;
  const step = useJourney((state) => state.step);
  const maxSeen = useJourney((state) => state.maxSeen);
  const sceneReady = useJourney((state) => state.sceneReady);
  const reducedMotion = useJourney((state) => state.reducedMotion);
  const goTo = useJourney((state) => state.goTo);
  const reveal = useJourney((state) => state.reveal);

  // The clock is read only in the browser, so the page looks the same before and after it loads.
  const [status, setStatus] = useState<PartyStatus | null>(null);
  const [entered, setEntered] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [waitedLongEnough, setWaitedLongEnough] = useState(false);
  const sawCountdown = useRef(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setStatus(getPartyStatus(now));
      setEntered(canEnter(now, previewCode));
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [previewCode]);

  useEffect(() => {
    setWebgl(hasWebGL());
    useJourney.setState({ reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches });
    const timer = window.setTimeout(() => setWaitedLongEnough(true), 12000);
    return () => window.clearTimeout(timer);
  }, []);

  // The moment the countdown ends (or the preview code is used), the pages behind it open.
  useEffect(() => {
    if (status === null) return;
    if (!entered) {
      sawCountdown.current = true;
      useJourney.setState({ step: 0, maxSeen: 0, unlocked: false });
      return;
    }
    const saved = Number(window.localStorage.getItem(PROGRESS_KEY));
    const furthest = isPreview ? LAST_STEP : Math.min(LAST_STEP, Math.max(1, Number.isFinite(saved) ? saved : 1));
    useJourney.setState({ step: 1, maxSeen: furthest, unlocked: true });
    if (sawCountdown.current) void throwConfetti();
  }, [entered, isPreview, status === null]);

  useEffect(() => {
    if (entered && !isPreview && maxSeen > 0) window.localStorage.setItem(PROGRESS_KEY, String(maxSeen));
  }, [entered, isPreview, maxSeen]);

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    // Browsers only allow sound after a tap; if this is refused the button simply stays on "Play music".
    audio.play().catch(() => setPlaying(false));
  };
  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  };

  const firstStep = isPreview ? 0 : 1;
  const chapter = CHAPTERS[step] ?? CHAPTERS[0];
  const nextChapter = CHAPTERS[step + 1];
  const age = status?.age ?? 0;
  const bare = step <= 1;
  const loading = webgl === true && !sceneReady && !waitedLongEnough;

  return (
    <div className="fixed inset-0 overflow-hidden bg-night">
      <div className="absolute inset-0" {...(sceneReady ? { "data-scene-ready": "" } : {})}>
        {webgl ? (
          <ClientOnly fallback={null}>
            <Suspense fallback={null}>
              <World />
            </Suspense>
          </ClientOnly>
        ) : (
          <StarrySkyBackdrop />
        )}
      </div>

      <audio
        ref={audioRef}
        src="/audio/birthday-tune.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-3 sm:p-5">
          <div className="min-w-0">
            <p className="truncate font-hand text-xl text-accent sm:text-2xl">{chapter.kicker}</p>
            <h2 className="truncate text-xl font-bold tracking-tight sm:text-3xl" data-testid="page-title">
              {chapter.title}
            </h2>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => useJourney.setState({ reducedMotion: !reducedMotion })}
              aria-pressed={reducedMotion}
              aria-label="Reduce motion"
              title={reducedMotion ? "Motion is reduced" : "Reduce motion"}
              className="pointer-events-auto flex size-11 cursor-pointer items-center justify-center rounded-full border border-border bg-card/80 text-card-foreground backdrop-blur-md transition-transform hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              {reducedMotion ? <Wind className="size-5 opacity-50" /> : <Sparkles className="size-5 text-accent" />}
            </button>
            <MusicButton playing={playing} onToggle={toggleMusic} />
          </div>
        </header>

        {isPreview ? (
          <p className="mx-auto mb-1 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">Preview mode</p>
        ) : null}
        {entered ? (
          <nav aria-label="Pages" className="mx-auto flex max-w-[calc(100%-1.5rem)] items-center justify-center gap-0.5 rounded-full bg-night/55 px-2 backdrop-blur-sm">
            {CHAPTERS.map((item, i) => {
              if (i < firstStep) return null;
              const open = i <= maxSeen;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={!open}
                  onClick={() => goTo(i)}
                  aria-label={open ? `Go to page: ${item.title}` : `Locked page: ${item.title}`}
                  aria-current={i === step ? "page" : undefined}
                  title={open ? item.title : "Still a surprise"}
                  className="pointer-events-auto flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-hidden disabled:cursor-not-allowed"
                >
                  {open ? (
                    <span className={cn("rounded-full transition-all", i === step ? "size-4 bg-accent shadow-glow" : "size-2.5 bg-foreground/60")} />
                  ) : (
                    <Lock className="size-3 text-muted-foreground" />
                  )}
                </button>
              );
            })}
          </nav>
        ) : null}

        <div className="min-h-0 flex-1" />

        <div className="bg-linear-to-t from-night via-night/70 to-transparent px-3 pt-10 pb-3 sm:px-5 sm:pb-5">
          <section
            key={step}
            aria-label={chapter.title}
            className={cn(
              "pointer-events-auto mx-auto max-h-[60svh] w-full max-w-3xl animate-pop-in overflow-y-auto",
              bare ? "px-1 py-2" : "rounded-3xl border border-border bg-card/65 p-4 shadow-pop backdrop-blur-md sm:p-6",
            )}
          >
            {step === 0 ? <CountdownPanel status={status} preview={isPreview} /> : null}
            {step === 1 ? (
              <WelcomePanel
                age={age}
                onStart={() => {
                  play();
                  goTo(2);
                }}
              />
            ) : null}
            {step === 2 ? <GalleryPanel /> : null}
            {step === 3 ? <CakePanel /> : null}
            {step === 4 ? <GiftPanel /> : null}
            {step === 5 ? <FoodiePanel /> : null}
            {step === 6 ? <GardenPanel /> : null}
            {step === 7 ? <WishesPanel /> : null}
            {step === 8 ? (
              <FinalePanel
                age={age}
                onCelebrate={() => {
                  reveal();
                  void throwConfetti();
                }}
              />
            ) : null}
          </section>

          {entered ? (
            <div className="pointer-events-auto mx-auto mt-3 flex w-full max-w-3xl items-center justify-between gap-3">
              {step > firstStep ? (
                <button type="button" onClick={() => goTo(step - 1)} className={cn(pill.quiet, "px-4 py-2.5 text-sm")}>
                  <ChevronLeft className="size-4" /> Back
                </button>
              ) : (
                <span />
              )}
              {nextChapter && step >= 2 ? (
                <button type="button" onClick={() => goTo(step + 1)} className={cn(pill.blue, "min-w-0 px-4 py-2.5 text-sm")}>
                  <span className="truncate">Next: {nextChapter.title}</span> <ChevronRight className="size-4 shrink-0" />
                </button>
              ) : null}
              {isPreview && step === 0 ? (
                <button type="button" onClick={() => goTo(1)} className={cn(pill.blue, "px-4 py-2.5 text-sm")}>
                  Skip the countdown <ChevronRight className="size-4" />
                </button>
              ) : null}
              {step === LAST_STEP ? (
                <p className="font-hand text-lg text-muted-foreground">Made with love by {FROM_NAME}</p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <div
        aria-hidden={!loading}
        className={cn(
          "pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-night transition-opacity duration-700",
          loading || webgl === null ? "opacity-100" : "opacity-0",
        )}
      >
        <Sparkles className="size-10 animate-twinkle text-accent" />
        <p className="font-hand text-3xl text-accent">Lighting the stars...</p>
      </div>
    </div>
  );
}

function StarrySkyBackdrop() {
  // Shown when the device cannot draw the 3D world: the same pages over a simpler starry sky.
  return (
    <div className="absolute inset-0 [&>div]:absolute [&>div]:z-0">
      <StarrySky />
    </div>
  );
}
