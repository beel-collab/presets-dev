import { useEffect, useRef, useState } from "react";

export type PictureShape = "wide" | "square" | "tall";

export interface GeneratedPicture {
  id: string;
  url: string;
  /** What is on it. Your model can describe it, or use the words people wrote. */
  alt: string;
  /** A small version for the row of versions. */
  small?: string;
}

/** `index` is the place of the picture, from 0 to count - 1. */
export type PicturePart =
  /** How far it is, from 0 to 1, and a rough first version when your model has one. */
  | { type: "progress"; index: number; progress: number; preview?: string }
  | { type: "picture"; index: number; picture: GeneratedPicture }
  /** Only this one did not work. The others go on. */
  | { type: "failed"; index: number };

export type GeneratePictures = (request: {
  prompt: string;
  shape: PictureShape;
  count: number;
  /** The picture people want to change. The prompt says what should be different. */
  from?: GeneratedPicture;
  signal: AbortSignal;
}) => AsyncIterable<PicturePart>;

export interface PictureRound {
  prompt: string;
  shape?: PictureShape;
  pictures: GeneratedPicture[];
  /** The picture this round started from. */
  from?: GeneratedPicture;
}

export interface Slot {
  state: "working" | "done" | "failed" | "stopped";
  progress: number;
  preview?: string;
  picture?: GeneratedPicture;
}
export interface Round {
  id: number;
  prompt: string;
  shape: PictureShape;
  from?: GeneratedPicture;
  slots: Slot[];
}

const fresh: Slot = { state: "working", progress: 0 };

/** Everything that was made, oldest first. */
export function useRounds(generate: GeneratePictures, defaultRounds: PictureRound[]) {
  const [rounds, setRounds] = useState<Round[]>(() =>
    defaultRounds.map(({ pictures, shape = "wide", ...round }, id) => ({ ...round, shape, id, slots: pictures.map((picture) => ({ state: "done", progress: 1, picture })) })),
  );
  const nextId = useRef(defaultRounds.length);
  const running = useRef(new Set<AbortController>());

  useEffect(() => {
    const all = running.current;
    return () => all.forEach((stopper) => stopper.abort());
  }, []);

  const change = (id: number, places: number[], to: (slot: Slot) => Slot) =>
    setRounds((now) => now.map((round) => (round.id === id ? { ...round, slots: round.slots.map((slot, index) => (places.includes(index) ? to(slot) : slot)) } : round)));

  /** Fills these places of the round. */
  async function fill({ id, prompt, shape, from }: Omit<Round, "slots">, places: number[]) {
    const stopper = new AbortController();
    running.current.add(stopper);
    const unfinished = (state: "failed" | "stopped") => change(id, places, (slot) => (slot.state === "working" ? { ...slot, state } : slot));
    try {
      for await (const part of generate({ prompt, shape, from, count: places.length, signal: stopper.signal })) {
        if (stopper.signal.aborted) break;
        change(id, [places[part.index]], (slot) =>
          part.type === "picture"
            ? { state: "done", progress: 1, preview: slot.preview, picture: part.picture }
            : part.type === "failed"
              ? { ...slot, state: "failed" }
              : { ...slot, progress: part.progress, preview: part.preview ?? slot.preview },
        );
      }
    } catch {
      // The places that are still empty say it.
    }
    unfinished(stopper.signal.aborted ? "stopped" : "failed");
    running.current.delete(stopper);
  }

  return {
    rounds,
    busy: rounds.some(({ slots }) => slots.some(({ state }) => state === "working")),
    add(round: Omit<Round, "id" | "slots">, count: number) {
      const next = { ...round, id: nextId.current++ };
      setRounds((now) => [...now, { ...next, slots: Array.from({ length: count }, () => fresh) }]);
      fill(
        next,
        Array.from({ length: count }, (_, index) => index),
      );
    },
    again(round: Round, place: number) {
      change(round.id, [place], () => fresh);
      fill(round, [place]);
    },
    stop() {
      running.current.forEach((stopper) => stopper.abort());
      setRounds((now) => now.map((round) => ({ ...round, slots: round.slots.map((slot) => (slot.state === "working" ? { ...slot, state: "stopped" } : slot)) })));
    },
  };
}
