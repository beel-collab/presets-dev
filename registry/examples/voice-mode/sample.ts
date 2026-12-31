import { useCallback, useEffect, useRef, useState } from "react";
import type { VoiceState, VoiceTurn } from "@/components/presets/voice-mode";

// Sample content: someone asks about the release tonight.
const talk = [
  { from: "person", text: "What is still open for the release tonight?" },
  { from: "ai", text: "All tests pass, and the notes are written. The new checkout still needs a second review. The release starts at eight." },
  { from: "person", text: "Ask Owen for the review, please." },
  { from: "ai", text: "Done. Owen has the pull request, with a note that it has to be ready by eight." },
] as const;

/** Stands in for the microphone, the speech service and the voice. It plays the sample talk once. */
export function useSampleTalk() {
  const [talking, setTalking] = useState(true);
  const [muted, setMuted] = useState(false);
  const [now, setNow] = useState<{ state: VoiceState; turns: VoiceTurn[] }>({ state: "listening", turns: [] });
  const [round, setRound] = useState(0);
  const next = useRef(0);
  const loud = useRef(false);

  useEffect(() => {
    if (!talking || muted) return;
    let timer: ReturnType<typeof setTimeout>;
    const wait = (time: number) => new Promise<void>((done) => (timer = setTimeout(done, time)));

    async function play() {
      while (next.current < talk.length) {
        const { from, text } = talk[next.current];
        const id = String(next.current);
        const say = (turn: VoiceTurn) => setNow(({ turns }) => ({ state: from === "ai" ? "speaking" : "listening", turns: [...turns.filter((old) => old.id !== id), turn] }));
        if (from === "ai") {
          setNow((old) => ({ ...old, state: "thinking" }));
          await wait(1600);
        } else await wait(500);
        loud.current = true;
        for (let at = text.indexOf(" "); at > 0; at = text.indexOf(" ", at + 1)) {
          say(from === "ai" ? { id, from, text, spoken: at } : { id, from, text: text.slice(0, at) });
          await wait(290);
        }
        say({ id, from, text });
        await wait(300);
        loud.current = false;
        next.current++;
      }
      setNow((old) => ({ ...old, state: "listening" }));
    }
    play();
    return () => {
      clearTimeout(timer);
      loud.current = false;
    };
  }, [talking, muted, round]);

  const level = useCallback(() => {
    const time = performance.now() / 1000;
    const voice = loud.current ? 0.55 + 0.25 * Math.sin(time * 5.1) * Math.sin(time * 1.7) + 0.2 * Math.sin(time * 19) * Math.sin(time * 7.3) : 0.05;
    return voice;
  }, []);

  return {
    talking,
    voice: {
      ...now,
      level,
      muted,
      onMutedChange: setMuted,
      onInterrupt() {
        next.current = talk.length;
        setRound(round + 1);
        setNow(({ turns }) => ({ state: "listening", turns: turns.map((turn, index) => (index === turns.length - 1 ? { ...turn, interrupted: true } : turn)) }));
      },
      onEnd: () => setTalking(false),
    },
    start() {
      next.current = 0;
      setMuted(false);
      setNow({ state: "listening", turns: [] });
      setTalking(true);
    },
  };
}
