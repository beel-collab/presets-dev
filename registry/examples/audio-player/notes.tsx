"use client";

import { useState } from "react";
import { AudioPlayer } from "@/components/presets/audio-player";
import { Avatar } from "@/components/presets/avatar";
import { cn } from "@/lib/utils";
import { makeNote } from "./tune";

const notes = [
  { from: "Lena Hoff", time: "9:38", seconds: 14, isMine: false },
  { from: "You", time: "9:41", seconds: 6, isMine: true },
  { from: "Lena Hoff", time: "9:42", seconds: 9, isMine: false },
];

export default function AudioPlayerNotes() {
  // Made from numbers here. In your app, give the addresses of the recordings.
  const [sounds] = useState(() => notes.map(({ seconds }, index) => makeNote(seconds, index * 71 + 11)));
  return (
    <ol className="flex w-full max-w-md flex-col gap-4">
      {notes.map(({ from, time, seconds, isMine }, index) => (
        <li key={time} className={cn("flex items-end gap-2", isMine && "justify-end")}>
          {!isMine && <Avatar name={from} size="sm" className="mb-6" />}
          <div className="min-w-0">
            <AudioPlayer
              variant="note"
              src={sounds[index]}
              seconds={seconds}
              title={`Voice note from ${from}, ${time}`}
              // A longer note is a longer bar.
              className={cn(seconds < 10 ? "w-64" : "w-80", isMine && "bg-primary text-primary-foreground [&_*]:outline-current")}
            />
            <p className={cn("mt-1 px-3 text-xs text-muted-foreground", isMine && "text-end")}>
              {isMine ? "Sent" : from.split(" ")[0]}, {time}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
