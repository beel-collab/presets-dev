import type { RewriteText } from "@/components/presets/ai-writer";

// Stands in for your server. It knows a few words and rules, so it works on any text a little.
export const rewriteText: RewriteText = async ({ text, wish, signal }) => {
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 1100);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
  const sets = rules[wish] ? [rules[wish]] : [rules.Simpler, rules.Shorter];
  let next = text;
  for (const [old, fresh] of sets.flat()) {
    next = next.replace(new RegExp(old, "gi"), (found) => (/^[A-Z]/.test(found) ? fresh.charAt(0).toUpperCase() + fresh.slice(1) : fresh));
  }
  const sentences = next.match(/[^.!?]+[.!?]+\s*/g) ?? [];
  if (wish === "Shorter" && next === text && sentences.length > 1) next = sentences.slice(0, Math.ceil(sentences.length / 2)).join("");
  return next.trim();
};

const rules: Record<string, [string, string][]> = {
  Shorter: [
    ["we would like to inform you that ", ""],
    ["due to the fact that", "because"],
    ["in the event that", "if"],
    ["it is recommended to", "please"],
    ["\\b(?:very|really|just|actually|quite) ", ""],
    ["prior to the start of the work", "before 8:00"],
    ["you can contact", "ask"],
  ],
  Simpler: [
    ["we would like to inform you that ", ""],
    ["will be turned off", "will be off"],
    ["approximately", "about"],
    ["due to the fact that the main database needs to be replaced", "because we have to replace the main database"],
    ["due to the fact that", "because"],
    ["in the event that you require assistance", "if you need help"],
    ["it is recommended to", "please"],
    ["prior to the start of the work", "before the work starts"],
    ["utilize", "use"],
    ["contact", "ask"],
    ["we really regret the trouble this causes", "we are sorry for the trouble"],
  ],
  Friendlier: [
    ["we would like to inform you that ", "a quick word before next week: "],
    ["it is recommended to pause", "it helps to pause"],
    ["please do not utilize the import page unti?ll? the work is finished", "please give the import page a rest until we are done"],
    ["this is normal", "do not worry, this is normal"],
    ["in the event that you require assistance, you can contact", "do you need a hand? Just ask"],
    ["we really regret the trouble this causes", "thank you for your patience"],
  ],
  "Fix mistakes": [
    ["untill", "until"],
    ["recieve", "receive"],
    ["\\bteh\\b", "the"],
    [" {2,}", " "],
    ["\\bi\\b", "I"],
  ],
};

export const sampleTitle = "The API is off on Tuesday";
export const sampleText = `Dear customers, we would like to inform you that the API of your projects will be turned off on Tuesday from 8:00 until approximately 9:30, due to the fact that the main database needs to be replaced.

It is recommended to pause your agents prior to the start of the work. Please do not utilize the import page until the work is finished.

When the API is back, give it a minute. The first calls may be slow. This is normal and no data is lost.

In the event that you require assistance, you can contact Owen Adams in the support team. We really regret the trouble this causes.

Lena Hoff
Platform team`;

/** A change that is there from the start, so people see what happens. */
export const sampleChange = {
  start: 16,
  end: 200,
  words: "the API of your projects will be off on Tuesday from 8:00 until about 9:30, because we have to replace the main database.",
};
