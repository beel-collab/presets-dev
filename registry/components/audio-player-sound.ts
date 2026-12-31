import { useEffect, useRef, useState } from "react";

/** Seconds as 0:07, 12:40 or 1:02:05. */
export function writeTime(seconds: number) {
  const all = Math.max(Math.floor(seconds + 0.05), 0);
  const parts = [Math.floor(all / 3600), Math.floor(all / 60) % 60, all % 60];
  return (parts[0] ? parts : parts.slice(1)).map((part, index) => (index ? String(part).padStart(2, "0") : part)).join(":");
}

// Larger files are played, but not read as a whole only to draw them.
const largest = 12_000_000;

/** How loud the sound is from start to end, as numbers from 0 to 1. Needs the whole file. */
export async function readPeaks(src: string | Blob, signal?: AbortSignal, count = 200): Promise<number[]> {
  const answer = typeof src === "string" ? await fetch(src, { signal }) : new Response(src);
  if (!answer.ok || Number(answer.headers.get("content-length")) > largest) {
    await answer.body?.cancel();
    throw new Error("This sound cannot be drawn.");
  }
  // This kind of context may decode before anybody pressed something.
  const sound = await new OfflineAudioContext(1, 1, 22050).decodeAudioData(await answer.arrayBuffer());
  const samples = sound.getChannelData(0);
  const size = samples.length / count;
  const loud = Array.from({ length: count }, (_, index) => {
    const part = samples.subarray(Math.floor(index * size), Math.floor((index + 1) * size));
    return Math.sqrt(part.reduce((sum, sample) => sum + sample * sample, 0) / (part.length || 1));
  });
  const loudest = Math.max(...loud) || 1;
  return loud.map((value) => Math.round((value / loudest) ** 0.75 * 100) / 100);
}

/** The wave of a sound. The caller's own numbers win, and a file that cannot be read gives undefined. */
export function usePeaks(src: string | Blob | undefined, own: number[] | undefined) {
  const [read, setRead] = useState<{ src: string | Blob; peaks: number[] }>();
  const mustRead = own === undefined;
  useEffect(() => {
    if (!src || !mustRead) return;
    const stop = new AbortController();
    readPeaks(src, stop.signal).then(
      (peaks) => !stop.signal.aborted && setRead({ src, peaks }),
      () => {},
    );
    return () => stop.abort();
  }, [src, mustRead]);
  return own ?? (read?.src === src ? read?.peaks : undefined);
}

// Two voices at once are only noise, so a new sound stops the one before.
let current: HTMLAudioElement | undefined;

export interface SoundOptions {
  /** The length, when you know it. Shows before the file is there. */
  seconds?: number;
  /** Where it starts, such as the place where people stopped last time. */
  start?: number;
  onEnded?: () => void;
  /** Called on every frame while it plays, with the place from 0 to 1. */
  onFrame: (part: number) => void;
}

/** Everything about playing. Put the ref audio on an audio element. */
export function useSound(src: string | Blob | undefined, { seconds: known, start = 0, onEnded, onFrame }: SoundOptions) {
  const audio = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(start);
  const [length, setLength] = useState<number>();
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const seconds = known ?? length ?? 0;
  const latest = useRef({ onEnded, onFrame, seconds, time });
  useEffect(() => {
    latest.current = { onEnded, onFrame, seconds, time };
  });

  const [shown, setShown] = useState(src);
  if (shown !== src) {
    setShown(src);
    setTime(start);
    setLength(undefined);
    setFailed(false);
  }

  useEffect(() => {
    const sound = audio.current;
    if (!sound || !src) return;
    const stop = new AbortController();
    const on = (name: string, react: () => void) => sound.addEventListener(name, react, { signal: stop.signal });
    let measuring = false;
    let frame = 0;

    function tell() {
      const { onFrame, seconds } = latest.current;
      onFrame(seconds ? Math.min(sound!.currentTime / seconds, 1) : 0);
    }
    function draw() {
      tell();
      frame = requestAnimationFrame(draw);
    }

    function begin() {
      setLength(sound!.duration);
      sound!.currentTime = latest.current.time;
    }

    on("loadedmetadata", () => {
      // Browsers record sound without writing down how long it is. A jump far past the end finds out.
      measuring = sound.duration === Infinity;
      if (measuring) sound.currentTime = 1e9;
      else begin();
    });
    on("durationchange", () => {
      if (!measuring || sound.duration === Infinity) return;
      measuring = false;
      begin();
    });
    on("timeupdate", () => {
      if (measuring) return;
      setTime(sound.currentTime);
      tell();
    });
    on("play", () => {
      if (current !== sound) current?.pause();
      current = sound;
      setPlaying(true);
      cancelAnimationFrame(frame);
      draw();
    });
    on("pause", () => {
      setPlaying(false);
      setWaiting(false);
      cancelAnimationFrame(frame);
    });
    on("waiting", () => setWaiting(true));
    on("playing", () => setWaiting(false));
    on("ended", () => {
      sound.currentTime = 0;
      latest.current.onEnded?.();
    });
    on("error", () => {
      setFailed(true);
      setPlaying(false);
      setWaiting(false);
    });

    const address = typeof src === "string" ? src : URL.createObjectURL(src);
    sound.src = address;
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      sound.pause();
      setPlaying(false);
      sound.removeAttribute("src");
      if (typeof src !== "string") URL.revokeObjectURL(address);
      if (current === sound) current = undefined;
    };
  }, [src, attempt]);

  function play() {
    const sound = audio.current;
    if (!sound) return;
    sound.playbackRate = speed;
    // The browser may refuse to play. A file that cannot be opened is found by the error event.
    sound.play().catch(() => setPlaying(false));
  }
  function seek(to: number) {
    const place = Math.min(Math.max(to, 0), seconds);
    if (audio.current) audio.current.currentTime = place;
    setTime(place);
    onFrame(seconds ? place / seconds : 0);
  }

  return {
    audio,
    time: Math.min(time, seconds || time),
    seconds,
    playing,
    waiting,
    failed,
    speed,
    seek,
    play,
    toggle: () => (playing ? audio.current?.pause() : play()),
    changeSpeed(next: number) {
      setSpeed(next);
      if (audio.current) audio.current.playbackRate = next;
    },
    retry() {
      setFailed(false);
      setAttempt(attempt + 1);
    },
  };
}
