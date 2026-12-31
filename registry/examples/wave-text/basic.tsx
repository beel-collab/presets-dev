"use client";

import { useEffect, useState } from "react";
import { WaveText } from "@/components/presets/wave-text";

export default function WaveTextBasic() {
  const [play, setPlay] = useState(0);
  // Once by itself, so people see that there is something to find.
  useEffect(() => {
    const timer = setTimeout(() => setPlay(1), 700);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full max-w-2xl text-center">
      <p className="text-muted-foreground">Not sure if Presets fits your team?</p>
      <a
        href="#say-hello"
        className="mt-4 inline-block rounded-lg px-2 text-5xl font-semibold tracking-tight text-balance outline-ring focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-7xl"
      >
        <WaveText play={play}>Come and say hello</WaveText>
      </a>
    </div>
  );
}
