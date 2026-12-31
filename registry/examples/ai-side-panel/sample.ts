import type { AskAboutPage, PanelMessage } from "@/components/presets/ai-side-panel-chat";
import type { PageBlock } from "@/components/presets/ai-side-panel-page";

// Stands in for your server. It knows a few answers about the sample page.
export const askAboutPage: AskAboutPage = async function* ({ question, passage, blocks, signal }) {
  await wait(900, signal);
  const find = (id: string) => blocks.find((block) => block.id === id)?.text;
  let { text, places = [], changes = [] } = samples[question] ?? other;
  if (passage) {
    const rewrite = easier[passage.block];
    const canChange = question !== passageQuestions[1] && rewrite && rewrite !== find(passage.block);
    changes = canChange ? [passage.block] : [];
    places = [];
    text = canChange ? "Shorter, and with the same facts. You can see it in the page." : question === passageQuestions[1] ? (meanings[passage.block] ?? "It means what it says. There is no hidden rule in it.") : "This is already short and clear. I would leave it.";
  }
  for (let at = 0; at < text.length; at += 4) {
    yield { type: "text", text: text.slice(at, at + 4) };
    await wait(16, signal);
  }
  for (const block of places) yield { type: "place", block };
  for (const block of changes) {
    if (easier[block] === find(block)) continue;
    await wait(250, signal);
    yield { type: "change", block, text: easier[block] };
  }
};

function wait(time: number, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, time);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(signal.reason);
    });
  });
}

// Sample content from here on: a page of the team handbook about being on call.
export const samplePage: PageBlock[] = [
  { id: "title", kind: "title", text: "Being on call" },
  { id: "intro", kind: "text", text: "One engineer looks after all alerts for a week, from Monday morning to the next Monday. Everyone in the platform team takes a turn, about every six weeks." },
  { id: "pay-title", kind: "heading", text: "Pay" },
  { id: "pay", kind: "text", text: "The allowance for on-call duty amounts to 320 dollars per week. An additional payment in the amount of 75 dollars is to be made for each night on which work was carried out, and will be disbursed together with the subsequent salary." },
  { id: "week-title", kind: "heading", text: "During the week" },
  { id: "handover", kind: "text", text: "Sam Ortiz hands over the open alerts on Monday at 10:00. In the event that an engineer is unable to take over, they are required to give notice in the channel #on-call in advance." },
  { id: "answer", kind: "text", text: "Answer an alert within 15 minutes. After that, it goes to the second engineer by itself." },
  { id: "after-title", kind: "heading", text: "Afterwards" },
  { id: "report", kind: "text", text: "Engineers are obligated to document each incident within a period of two working days. Should follow-up work be required, a corresponding issue is to be created in Linear." },
];

const easier: Record<string, string> = {
  pay: "You get 320 dollars per week, and 75 dollars more for each night you had to work. Both come with your next salary.",
  handover: "Sam Ortiz hands over the open alerts on Monday at 10:00. If you cannot take over, please write in #on-call first.",
  report: "Please write down each incident within two working days. If there is more to do, create an issue in Linear.",
};

const meanings: Record<string, string> = {
  pay: "A quiet week pays 320 dollars. If you had to work on two nights, it is 470 dollars: 320 for the week and 2 times 75.",
  report: "Write down what happened while you still remember it. If something is left to fix, it needs its own issue.",
};

export const pageQuestions = ["Make it easier to read", "What do two nights of work pay?", "What will people still ask?"];
export const passageQuestions = ["Make this shorter", "What does this mean?"];

const samples: Record<string, { text: string; places?: string[]; changes?: string[] }> = {
  [pageQuestions[0]]: {
    text: "Three parts sound like a contract. I wrote them the way you would say them. The amounts and times are the same.",
    changes: ["pay", "handover", "report"],
  },
  [pageQuestions[1]]: { text: "**150 dollars**, on top of the 320 dollars for the week. That is 470 dollars together, and it comes with your next salary.", places: ["pay"] },
  [pageQuestions[2]]: { text: "Three things are not on the page:\n\n1. Who is the second engineer?\n2. Can two people swap their weeks?\n3. Do I get the morning off after a night of work?\n\nTell me the answers, and I will add them.", places: ["handover", "answer"] },
};

const other = { text: "This is a sample answer, because this example has no AI. Pass `ask` with a call to your server." };

/** A first question that is already answered, so people see what happens. */
export const sampleMessages: PanelMessage[] = [
  { id: "q", from: "person", text: pageQuestions[0] },
  { id: "a", from: "ai", text: samples[pageQuestions[0]].text, changes: ["s-pay", "s-handover", "s-report"] },
];
export const sampleChanges = ["pay", "handover", "report"].map((block) => ({
  id: `s-${block}`,
  block,
  before: samplePage.find(({ id }) => id === block)!.text,
  after: easier[block],
}));
