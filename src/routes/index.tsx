import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";

import { Cake } from "@/components/birthday/Cake";
import { Countdown } from "@/components/birthday/Countdown";
import { FinalSurprise } from "@/components/birthday/FinalSurprise";
import { FoodieCorner } from "@/components/birthday/FoodieCorner";
import { Gallery } from "@/components/birthday/Gallery";
import { Gift } from "@/components/birthday/Gift";
import { MusicButton } from "@/components/birthday/MusicButton";
import { NightGarden } from "@/components/birthday/NightGarden";
import { StarrySky } from "@/components/birthday/StarrySky";
import { Welcome } from "@/components/birthday/Welcome";
import { Wishes } from "@/components/birthday/Wishes";
import { FROM_NAME, HER_NAME } from "@/lib/birthday";

const TITLE = `Happy Birthday, ${HER_NAME}`;
const DESCRIPTION = `A starry little birthday surprise for ${HER_NAME}: a countdown, cake, gifts, snacks and a letter from ${FROM_NAME}.`;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  const play = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    // Browsers only allow sound after a tap; if this is refused the button simply stays on "Play music".
    audio.play().catch(() => setPlaying(false));
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else audio.pause();
  };

  const start = () => {
    play();
    document.getElementById("countdown")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <StarrySky />
      <audio
        ref={audioRef}
        src="/audio/birthday-tune.mp3"
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <main>
        <Welcome onStart={start} />
        <Countdown />
        <Gallery />
        <Cake />
        <Gift />
        <FoodieCorner />
        <NightGarden />
        <Wishes />
        <FinalSurprise />
      </main>
      <footer className="px-5 pt-6 pb-28 text-center font-hand text-2xl text-muted-foreground">
        Made with a ridiculous amount of love by {FROM_NAME}
      </footer>
      <MusicButton playing={playing} onToggle={toggle} />
    </>
  );
}
