"use client";

import { useState } from "react";
import { AudioPlayer } from "@/components/presets/audio-player";
import { Avatar } from "@/components/presets/avatar";
import { type VoiceNote, VoiceRecorder } from "@/components/presets/voice-recorder";
import { cn } from "@/lib/utils";
import { makeNote } from "@/registry/examples/audio-player/tune";

interface Sent extends Omit<VoiceNote, "peaks"> {
  id: number;
  isMine?: boolean;
  time: string;
  peaks?: number[];
}

export default function VoiceRecorderBasic() {
  // The first two are made from numbers. In your app they come from your server.
  const [notes, setNotes] = useState<Sent[]>(() => [
    { id: 1, time: "9:38", seconds: 14, audio: makeNote(14, 11) },
    { id: 2, time: "9:41", seconds: 6, audio: makeNote(6, 82), isMine: true },
  ]);

  async function send(note: VoiceNote) {
    // Stands in for your server.
    await new Promise((resolve) => setTimeout(resolve, 700));
    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: false });
    setNotes((all) => [...all, { ...note, id: all.length + 1, time, isMine: true }]);
  }

  return (
    <section aria-label="Voice notes with Lena Hoff" className="w-full max-w-md rounded-3xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-sm">
      <header className="flex items-center gap-3 border-b pb-4">
        <Avatar name="Lena Hoff" />
        <div>
          <h3 className="font-semibold">Lena Hoff</h3>
          <p className="text-muted-foreground">Terrace, second week</p>
        </div>
      </header>
      <ol className="flex max-h-80 flex-col-reverse gap-4 overflow-y-auto py-4">
        {notes.toReversed().map(({ id, isMine, time, seconds, audio, peaks }) => (
          <li key={id} className={cn("max-w-full", isMine ? "self-end" : "self-start")}>
            <AudioPlayer
              variant="note"
              src={audio}
              seconds={seconds}
              peaks={peaks}
              title={`Voice note from ${isMine ? "you" : "Lena"}, ${time}`}
              className={cn(seconds < 10 ? "w-64" : "w-80", isMine && "bg-primary text-primary-foreground [&_*]:outline-current")}
            />
            <p className={cn("mt-1 px-3 text-xs text-muted-foreground", isMine && "text-end")}>{time}</p>
          </li>
        ))}
      </ol>
      <VoiceRecorder onSend={send} label="Record an answer" />
    </section>
  );
}
