"use client";

import { useState } from "react";
import { AudioPlayer } from "@/components/presets/audio-player";
import { makeNote } from "./tune";

// A long file is not read as a whole only to draw it. Save these numbers once, when it is uploaded.
const peaks = Array.from({ length: 200 }, (_, index) => {
  const loud = 0.25 + 0.3 * Math.abs(Math.sin(index * 0.9)) + 0.45 * Math.abs(Math.sin(index * 0.11 + 1)) ** 2;
  return Math.round(loud * (index % 41 < 4 ? 0.12 : 1) * 100) / 100;
});

export default function AudioPlayerLong() {
  // Twenty seconds, thirty times. In your app, give the address of the file.
  const [episode] = useState(() => makeNote(20, 7, 30));
  return (
    <AudioPlayer src={episode} title="Episode 12: How we moved to one database" description="Paige Nash talks with Sam Ortiz" seconds={600} startSeconds={214} peaks={peaks} skipSeconds={15} className="max-w-xl" />
  );
}
