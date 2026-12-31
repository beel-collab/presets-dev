import type { RaceAnswer } from "@/components/presets/model-race";

const answers: Record<string, { wait: number; pace: number; text: string }> = {
  small: { wait: 350, pace: 45, text: "Your build got slower because the cache is empty after each change to `package.json`.\n\nCache the folder `~/.npm` and it is fast again." },
  medium: {
    wait: 900,
    pace: 55,
    text: "Two things changed on December 14:\n\n1. The cache key now has the date in it, so **every day starts empty**.\n2. The tests run after the build. They ran next to it before.\n\nTake the date out of the key first. That alone saves most of the time.",
  },
  large: {
    wait: 2300,
    pace: 60,
    text: "The cache key has the date in it since December 14, so the first build of each day starts empty. That explains the slow mornings.\n\nThe slow afternoons have another reason: the tests now wait for the build.\n\n- Use the lock file as the key\n- Run tests and build at the same time\n\nI would do the first one today. It is one line.",
  },
};

/** Stands in for your server, which would call three real models. */
export const answerQuestion: RaceAnswer = async function* ({ question, model, signal }) {
  const { wait, pace, text } = answers[model];
  await pause(wait, signal);
  if (question.toLowerCase().includes("fail") && model === "medium") throw new Error("Too many requests");
  for (const piece of text.match(/\S+\s*/g) ?? []) {
    yield piece;
    await pause(pace, signal);
  }
};

function pause(time: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });
}
