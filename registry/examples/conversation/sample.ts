import type { ConversationEvent, Customer, Draft, Entry, Order, Talk } from "@/components/presets/conversation-state";
import type { Teammate } from "@/components/presets/support-talk";

// Sample content: a domain that does not work, two days before a launch.
export const me = "Lena Hoff";
export const team: Teammate[] = [
  { name: "Lena Hoff", status: "online" },
  { name: "Paige Nash", status: "online" },
  { name: "Owen Adams", status: "online" },
  { name: "Sam Ortiz", status: "away" },
  { name: "Mira Solberg", status: "offline" },
];
/** A fixed time, so the example always looks the same. */
export const now = "2027-03-17T10:40";
export const talk: Talk = { owner: me, state: "open" };

export const customer: Customer = { name: "Marta Kowalski", city: "Gdynia, Poland", since: "Customer since 2024", email: "marta@kowalski.example", phone: "+48 555 010 233" };
export const subject = "Domain shows a warning";

export const orders: Order[] = [
  {
    id: "4127", date: "Mar 12", state: "Paid", total: "$373",
    items: [{ name: "Team plan, first month", price: "$349" }, { name: "Own domain", price: "$24" }],
  },
  { id: "3988", date: "Nov 20, 2026", state: "Paid", total: "$96", items: [{ name: "Build minutes, 4 packs", price: "$96" }] },
  { id: "3711", date: "May 4, 2024", state: "One part paid back", isReturned: true, total: "$143", items: [{ name: "2 extra seats", price: "$78" }, { name: "Log storage", price: "$65" }] },
];

const today = "2027-03-17T";
export const entries: Entry[] = [
  { id: "ask", kind: "message", from: customer.name, channel: "email", at: "2027-03-11T18:40", text: "Hello, we want to move our app to Presets next week. Can we keep our own domain, and will there be a time when nobody gets in?" },
  { id: "move", kind: "message", from: "Owen Adams", isTeam: true, channel: "email", at: "2027-03-12T09:15", text: "Hi Marta, yes, you keep it. Both versions run side by side until you change one record at your domain company. That takes a few minutes." },
  { id: "warning", kind: "message", from: customer.name, channel: "email", at: `${today}05:20`, text: "We moved our app to Presets last night and now the browser shows a security warning on our own domain. Nobody can get in. We launch on Friday. Can you fix it before that?" },
  {
    id: "call", kind: "call", from: "Owen Adams", isTeam: true, channel: "phone", at: `${today}08:55`, minutes: 4,
    text: "Marta called. An old record at the domain company still points to the old server, so we cannot make the certificate. The launch is on Friday at 8 in the morning. Another address is fine until then.",
    lines: [
      { from: "Marta", text: "I sent you an email this morning, about the warning on our domain." },
      { from: "Owen", text: "I see it. Did you delete the old record at your domain company?" },
      { from: "Marta", text: "No, I only added the new one. I am deleting the old one now." },
      { from: "Owen", text: "Then it takes a day until the change is everywhere. Would another address be all right until then?" },
      { from: "Marta", text: "Any address. We launch on Friday at 8, it just has to work." },
    ],
  },
  { id: "spare", kind: "note", from: "Owen Adams", isTeam: true, channel: "email", at: `${today}09:10`, text: "The old record is gone since 9:05. Until the certificate is there, I set up kowalski.presets.example for the app. It works without a warning." },
  { id: "news", kind: "message", from: customer.name, channel: "chat", at: `${today}10:12`, text: "Hi, any news? I have to know today, or we move the launch to next week." },
];

/** What the assistant wrote before the page opened. The facts are what a person has to check. */
export const draft: Draft = {
  text: "Hi Marta,\n\nI am sorry about your first night with us. Your app now also runs at kowalski.presets.example, without a warning. Your own domain will work again on Thursday. You can use both addresses for 30 days, so nothing breaks at the launch.\n\nWe also give you back the $24 for the domain.\n\nHave a great launch!\nLena",
  facts: [
    { id: "address", text: "kowalski.presets.example", source: "Owen’s note: “I set up kowalski.presets.example for the app.”", at: "spare" },
    { id: "day", text: "on Thursday", source: "House rules: a certificate is ready 24 hours after the old record is gone." },
    { id: "days", text: "for 30 days", source: "House rules: a second address stays for 30 days." },
    { id: "money", text: "the $24", source: "Marta paid $24 in order 4127. I found no rule that says you give it back.", at: "4127", isUnsure: true },
  ],
};

const shortDraft: Draft = {
  text: "Hi Marta, yes! Your app runs at kowalski.presets.example now, and your own domain works again on Thursday. No need to move the launch.",
  facts: draft.facts.slice(0, 2),
};

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

/** Stands in for your own AI. Give it the talk, the orders and your rules, and let it say where each fact comes from. */
export async function writeDraft(channel: "email" | "chat"): Promise<Draft> {
  await wait(1600);
  return channel === "chat" ? shortDraft : draft;
}

/** Stands in for a live connection to your server. Marta writes once more. */
export function listenToCustomer(tell: (event: ConversationEvent) => void) {
  const timers = [
    setTimeout(() => tell({ type: "writing", isWriting: true }), 24_000),
    setTimeout(() => tell({ type: "entry", entry: { id: "live", kind: "message", from: customer.name, channel: "chat", at: `${today}10:40`, text: "I just opened the new address and it works. We can launch with that one!" } }), 29_000),
  ];
  return () => timers.forEach(clearTimeout);
}
