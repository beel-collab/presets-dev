import type { PromptRequest, PromptVersion, PublishPrompt, RunPrompt } from "@/components/presets/prompt-editor-names";

const wait = (time: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });

// Stands in for your server, which asks the model. Here it only looks for a few words in the prompt.
export const runPrompt: RunPrompt = async function* (request) {
  const answer = sampleAnswer(request);
  await wait(700, request.signal);
  for (let at = 0; at < answer.length; at += 9) {
    yield answer.slice(at, at + 9);
    await wait(30, request.signal);
  }
};

// Stands in for your server. It knows who is signed in and what day it is.
export const publishPrompt: PublishPrompt = async (next) => {
  await wait(800);
  return { ...next, by: "Lena Hoff", date: "2026-12-24" };
};

// Sample content from here on: a platform for software teams that answers its support tickets.
function sampleAnswer({ text, values }: Pick<PromptRequest, "text" | "values">) {
  const uses = (name: string) => text.includes(`{{${name}}}`) && values[name]?.trim();
  const words = Number(/under (\d+) words/i.exec(text)?.[1] ?? 200);
  return [
    `Hi ${uses("customer_name") || "there"},`,
    [
      `Thank you for writing to ${uses("product_name") || "us"}${words < 60 ? "." : ", and for the kind words about the new logs."}`,
      /sorry/i.test(text) ? "We are sorry that your deployment failed twice on Sunday. Since Monday, every build has twice the memory." : "What a pity about the deployment!",
      /never offer/i.test(text) ? "" : "Your next month is free, of course!",
      words < 60 ? "" : "If it happens again, just answer this email.",
    ]
      .filter(Boolean)
      .join(" "),
    uses("signed_by") ? `${uses("signed_by")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

const base = "You answer support tickets for {{product_name}}, a platform for software teams.\n\nAnswer this ticket from {{customer_name}}:\n\n{{ticket}}\n\n";
const care = "Thank them by name. If something went wrong, say sorry once, and say what we do about it. Never offer money or a free month.\n\n";

export const samplePrompt = {
  name: "Reply to a ticket",
  versions: [
    { number: 1, text: "Write a reply to this ticket for {{product_name}}:\n\n{{ticket}}", by: "Paige Nash", date: "2026-11-24", note: "The first one" },
    { number: 2, text: `${base}Thank them by name.`, by: "Paige Nash", date: "2026-12-02", note: "It knows the name of the customer" },
    { number: 3, text: `${base}Thank them by name.\n\nStay under 80 words. Sign as {{signed_by}}.`, by: "Owen Adams", date: "2026-12-09", note: "Shorter, and signed by a person" },
    { number: 4, text: `${base}${care}Stay under 80 words. Sign as {{signed_by}}.`, by: "Lena Hoff", date: "2026-12-18", note: "No more free months" },
  ] satisfies PromptVersion[],
  draft: `${base}${care}Sound {{tone}}. Stay under 50 words. Sign as {{signed_by}}.`,
  values: {
    product_name: "Presets",
    customer_name: "Marta",
    ticket: "The new logs are great! But on Sunday our deployment failed twice. It said: out of memory.",
    signed_by: "Sam, support team",
    tone: "warm, like a good colleague",
  } as Record<string, string>,
};

/** What the draft and the live version answered, so people see something before they press the button. */
export const sampleAnswers = {
  draft: sampleAnswer({ text: samplePrompt.draft, values: samplePrompt.values }),
  4: sampleAnswer({ text: samplePrompt.versions[3].text, values: samplePrompt.values }),
};
