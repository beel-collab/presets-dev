import type { AnswerQuestion, RevealModels } from "@/components/presets/model-compare";
import type { ComparedModel, ComparedRound } from "@/components/presets/model-compare-score";

/**
 * Stands in for your server. A real one picks two models and mixes their sides. It does not send any names here,
 * because people can look into what a page receives.
 */
export const answerQuestion: AnswerQuestion = async function* ({ question, side, signal }) {
  const text = (samples.find((one) => one.question === question) ?? other)[side];
  await wait(side === "a" ? 700 : 1100, signal);
  for (let at = 0; at < text.length; at += 12) {
    yield text.slice(at, at + 12);
    await wait(side === "a" ? 30 : 45, signal);
  }
};

/** Stands in for your server. A real one saves the pick, and then sends the names back. */
export const revealModels: RevealModels = async ({ question }) => {
  await wait(300);
  return (samples.find((one) => one.question === question) ?? other).models;
};

function wait(time: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// Sample content from here on. The models are made up.
const large = (detail: string) => ({ name: "Presets Large", detail });
const medium = (detail: string) => ({ name: "Presets Medium", detail });
const small = (detail: string) => ({ name: "Presets Small", detail });

interface Sample {
  question: string;
  a: string;
  b: string;
  models: [ComparedModel, ComparedModel];
}

const samples: Sample[] = [
  {
    question: "Some people cannot upload photos. What should I check first?",
    a: "Start with the size of the photos. Phones make files of 5 MB and more, and many servers stop at 4 MB.\n\nCheck three things in this order:\n\n1. **Size.** Upload a photo of 1 MB and one of 8 MB. If only the large one fails, it is the limit.\n2. **Type.** iPhones save photos as HEIC. Many servers only take JPG and PNG.\n3. **Time.** On a slow connection, the server may give up before the photo is there.\n\nMost of the time it is the first one.",
    b: "Look at what the failed uploads have in common, before you change anything.\n\nOpen your error log and sort the failed ones by file size, then by browser. If they are all large, raise the limit. If they all come from one browser, look at the file type.\n\nThen make photos smaller in the browser before you send them. That solves most of these cases for good, and uploads get faster for everyone.",
    models: [medium("3.1 seconds, 0.4 cents"), large("6.2 seconds, 0.9 cents")],
  },
  {
    question: "Answer a customer who was charged twice.",
    a: "Hello,\n\nyou are right, we charged your card twice, and we are sorry. The second payment is on its way back to you. It takes three to five days, depending on your bank.\n\nWe found the mistake and fixed it, so it will not happen next month. If the money is not there by Friday, answer this email, and we look into it the same day.\n\nLena Hoff",
    b: "Hello,\n\nwe are very sorry to hear about your experience! Your satisfaction is extremely important to us and we take all billing questions very seriously. Our team will look into this as soon as possible!\n\nYour support team",
    models: [large("5.8 seconds, 0.8 cents"), small("1.2 seconds, 0.1 cents")],
  },
  {
    question: "Explain what an API key is to someone who does not write code.",
    a: "Think of the key card of an office. The door does not ask who you are. It only looks at the card.\n\nAn API key does the same for programs. When one program wants something from another, it shows its key, and the other one knows **who is asking** and what they may do.\n\nThat is also why you never share it. Whoever has the card can open the door.",
    b: "An API key is a long, secret text that lets one program use another.\n\n| | Password | API key |\n|---|---|---|\n| Who uses it | A person | A program |\n| How many | One | One for each program |\n| When it leaks | Change it | Delete it, make a new one |\n\nKeep it as safe as a password, and never send it by email.",
    models: [small("1.4 seconds, 0.1 cents"), medium("2.9 seconds, 0.4 cents")],
  },
];

const other: Omit<Sample, "question"> = {
  a: "This is a sample answer, because no model is connected here. Pass your own `answer` to get a real one.",
  b: "No model is connected here, so this text is always the same.\n\nYour server goes into `answer` and `reveal`.",
  models: [small("1.1 seconds, 0.1 cents"), large("3.9 seconds, 0.8 cents")],
};

export const sampleQuestions = samples.map(({ question }) => question);

/** The first question has its answers from the start. */
export const firstRound: { question: string; texts: [string, string] } = { question: samples[0].question, texts: [samples[0].a, samples[0].b] };

export const sampleHistory: ComparedRound[] = [
  { models: [large(""), small("")], pick: "a" },
  { models: [medium(""), large("")], pick: "a" },
  { models: [small(""), medium("")], pick: "equal" },
  { models: [large(""), medium("")], pick: "a" },
  { models: [small(""), large("")], pick: "b" },
];
