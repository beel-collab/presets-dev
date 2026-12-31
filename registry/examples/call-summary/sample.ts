import type { Call, CallPoint } from "@/components/presets/call-summary-parts";

// Sample content: three people plan a beta.
export const call: Call = {
  title: "Plan for the agent beta",
  at: "2026-12-17T09:00:00Z",
  seconds: 252,
  people: [
    { id: "lena", name: "Lena Hoff" },
    { id: "owen", name: "Owen Adams" },
    { id: "paige", name: "Paige Nash" },
  ],
  turns: [
    { id: "1", speaker: "lena", from: 0, to: 14, text: "Good morning, both. We have two things today: the day the beta starts, and how many teams we want. Owen, how did the load test go?" },
    { id: "2", speaker: "owen", from: 15, to: 38, text: "I ran it on Tuesday. With the machines we have, there is room for thirty teams, not forty. We only get more if we leave out the live logs." },
    { id: "3", speaker: "paige", from: 39, to: 47, text: "Forty was in the budget. A team pays 60 dollars a month, so ten fewer is 600 dollars less." },
    { id: "4", speaker: "lena", from: 48, to: 60, text: "And the live logs are why people trust an agent. I would not give them up." },
    { id: "5", speaker: "owen", from: 61, to: 76, text: "Then thirty, and the live logs. More teams ask for a place every week, so all of them will be full." },
    { id: "6", speaker: "paige", from: 77, to: 83, text: "Fine with me, if we raise the price a little." },
    { id: "7", speaker: "lena", from: 84, to: 100, text: "Good. Thirty teams, and the live logs stay. What would the price be, Paige?" },
    { id: "8", speaker: "paige", from: 101, to: 121, text: "With 80 dollars a team we get 2,400 dollars a month. That is exactly what forty teams would have paid us." },
    { id: "9", speaker: "owen", from: 122, to: 129, text: "Eighty is still less than what most teams told us they would pay." },
    { id: "10", speaker: "lena", from: 130, to: 141, text: "Then it is 80 dollars. Owen, can you tell the teams on the list before they plan their year?" },
    { id: "11", speaker: "owen", from: 142, to: 153, text: "Yes. I will write to them by Wednesday, with the new price." },
    { id: "12", speaker: "lena", from: 154, to: 170, text: "Now the day. We move the database on February 2, so that is out. What about February 9?" },
    { id: "13", speaker: "paige", from: 171, to: 180, text: "The 9th works. The whole support team is there that Tuesday, I asked them." },
    { id: "14", speaker: "owen", from: 181, to: 186, text: "Works for me too." },
    { id: "15", speaker: "lena", from: 187, to: 197, text: "February 9 it is. Somebody has to write the pages for the docs." },
    { id: "16", speaker: "paige", from: 198, to: 210, text: "I will do it. They have to be ready by January 29." },
    { id: "17", speaker: "owen", from: 211, to: 224, text: "What about help at night? In the last beta we had one person for six time zones." },
    { id: "18", speaker: "lena", from: 225, to: 239, text: "I will ask the support team what a second person costs. We can decide it when we know." },
    { id: "19", speaker: "paige", from: 240, to: 252, text: "Great. Then I have all I need. Thank you both." },
  ],
};

export const summary = "The agent beta starts on Tuesday, February 9, with 30 teams instead of 40. A team now pays $80 a month, so the income stays at $2,400. Help at night is still open.";

export const points: CallPoint[] = [
  { id: "teams", kind: "decision", text: "30 teams, and the live logs stay", turn: "7", quote: "Thirty teams, and the live logs stay." },
  { id: "price", kind: "decision", text: "A team pays $80 instead of $60 a month", turn: "10", quote: "Then it is 80 dollars." },
  { id: "day", kind: "decision", text: "The beta starts on Tuesday, February 9", turn: "15", quote: "February 9 it is." },
  { id: "list", kind: "task", text: "Send the new price to the teams on the list", turn: "11", quote: "I will write to them by Wednesday, with the new price.", owner: "owen", due: "2026-12-23" },
  { id: "docs", kind: "task", text: "Write the pages for the docs", turn: "16", quote: "They have to be ready by January 29.", owner: "paige", due: "2027-01-29" },
  { id: "night", kind: "task", text: "Ask what a second person at night costs", turn: "18", quote: "I will ask the support team what a second person costs.", owner: "lena" },
  { id: "help", kind: "question", text: "Do we need a second person for help at night?", turn: "17", quote: "What about help at night?" },
];
