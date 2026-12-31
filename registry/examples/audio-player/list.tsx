"use client";

import { useState } from "react";
import { AudioPlayerList, type Track } from "@/components/presets/audio-player-list";
import { photos } from "@/registry/examples/cover-flow/photos";
import { makeTune } from "./tune";

const songs = [
  { id: "forest", title: "Forest morning", description: "For the first hour", picture: photos.forest, alt: "Sunlight that falls through mist between tall trees", key: 0, beat: 0.42, bars: 12 },
  { id: "lake", title: "Still water", description: "For reading code", picture: photos.lake, alt: "A turquoise lake between dark trees and steep mountains", key: -5, beat: 0.5, bars: 14 },
  { id: "coast", title: "Low tide", description: "For writing", picture: photos.coast, alt: "Steep green cliffs beside a beach and a turquoise sea", key: 3, beat: 0.38, bars: 16 },
  { id: "aurora", title: "Northern lights", description: "For late releases", picture: photos.aurora, alt: "Green northern lights over snowy mountains and still water", key: -3, beat: 0.55, bars: 12 },
  { id: "dune", title: "Warm sand", description: "For the last hour", picture: photos.dune, alt: "Red sand dunes under a clear evening sky", key: 5, beat: 0.45, bars: 15 },
];

export default function AudioPlayerWithList() {
  // Made from numbers here. In your app, give the addresses of your files.
  const [tracks] = useState<Track[]>(() =>
    songs.map(({ picture, alt, key, beat, bars, ...song }) => ({
      ...song,
      src: makeTune({ key, beat, bars }),
      seconds: bars * 4 * beat + 2,
      cover: <img src={picture(560, 420)} alt={alt} />,
    })),
  );
  return <AudioPlayerList title="Music to work to" tracks={tracks} className="max-w-2xl" />;
}
