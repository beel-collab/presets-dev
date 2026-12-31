import type { InboxEvent, Question } from "@/components/presets/support-inbox-state";
import type { Teammate, TalkMessage } from "@/components/presets/support-talk";
import type { SidebarLink } from "@/components/presets/sidebar";

// Sample content: a morning in the support team of a platform for software teams.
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

let count = 0;
type Line = [at: string, text: string, from?: string];
/** Lines from the customer, or from the person in the team who is named. */
function talk(customer: string, channel: TalkMessage["channel"], lines: Line[]): TalkMessage[] {
  return lines.map(([at, text, from]) => ({ id: `message-${count++}`, from: from ?? customer, isTeam: from !== undefined, channel, at, text }));
}

const today = "2027-03-17T";
export const questions: Question[] = [
  {
    id: "domain", customer: "Marta Kowalski", subject: "Our domain shows a warning", channel: "email", state: "open", since: `${today}05:20`,
    messages: talk("Marta Kowalski", "email", [
      [`${today}05:20`, "Hello, we moved our app to Presets last night and now the browser shows a security warning on our own domain. Nobody can get in. We launch on Friday. Can you fix it before that?"],
    ]),
  },
  {
    id: "twice", customer: "Daniel Owens", subject: "I paid twice for March", channel: "email", state: "open", since: `${today}06:05`, owner: "Paige Nash", writer: "Paige Nash",
    messages: talk("Daniel Owens", "email", [
      [`${today}06:05`, "There are two payments of $140 on my card for March, but we have one workspace. Please send one of them back."],
    ]),
  },
  {
    id: "deploy", customer: "Hannah Lindqvist", subject: "It says live, but I see the old version", channel: "chat", state: "open", since: `${today}07:30`, owner: "Lena Hoff",
    messages: talk("Hannah Lindqvist", "chat", [
      ["2027-03-16T16:02", "Hi! Our build has been waiting for an hour. When does it start?"],
      ["2027-03-16T16:09", "There was a line, sorry. It starts in a few minutes.", "Lena Hoff"],
      [`${today}07:30`, "It says live since 7:05, but I still see the old page. My colleagues do too."],
    ]),
  },
  {
    id: "plan", customer: "Rafael Costa", subject: "Which plan for 40 agents?", channel: "email", state: "open", since: `${today}08:10`,
    messages: talk("Rafael Costa", "email", [
      [`${today}08:10`, "We want to run about 40 agents at the same time from April on. Most of them work at night. Is the Team plan enough, or do we need the Company plan?"],
    ]),
  },
  {
    id: "address", customer: "Jack Webber", subject: "Can I still change the web address?", channel: "email", state: "open", since: `${today}08:42`, owner: "Owen Adams",
    messages: talk("Jack Webber", "email", [[`${today}08:42`, "I made a workspace last night and there is a typo in its address. It should be webber-labs, with two b. Is it too late?"]]),
  },
  {
    id: "seats", customer: "Ingrid Sørensen", subject: "24 seats for our new team", channel: "email", state: "open", since: `${today}09:05`, owner: "Lena Hoff",
    messages: talk("Ingrid Sørensen", "email", [
      ["2027-03-15T11:20", "We need 24 more seats from May on. Is there a better price for that many?"],
      ["2027-03-15T13:45", "Yes, from 20 seats you pay 15 percent less. Shall I write you an offer?", "Lena Hoff"],
      [`${today}09:05`, "Yes please! We also need one invoice for the whole year, not one each month."],
    ]),
  },
  {
    id: "phone", customer: "Tom Achterberg", subject: "Cannot sign in with a new phone", channel: "phone", state: "open", since: `${today}09:31`, owner: "Sam Ortiz",
    messages: talk("Tom Achterberg", "phone", [[`${today}09:31`, "Left a message: the sign-in codes are on the old phone, and the backup codes do not work. Please call back after 2 PM."]]),
  },
  {
    id: "deleted", customer: "Alison Reed", subject: "Can I get a deleted project back?", channel: "chat", state: "open", since: `${today}09:52`,
    messages: talk("Alison Reed", "chat", [[`${today}09:52`, "I deleted the wrong project ten minutes ago. Is there a way to get it back?"]]),
  },
  {
    id: "invoice", customer: "Peter Novák", subject: "Invoice with the name of our company", channel: "email", state: "open", since: `${today}10:14`,
    messages: talk("Peter Novák", "email", [[`${today}10:14`, "Our accounting needs the invoice on Novák Software, not on my own name. Can you change that?"]]),
  },
  {
    id: "region", customer: "Chloé Martin", subject: "Will there be servers in Paris?", channel: "chat", state: "open", since: `${today}10:33`,
    messages: talk("Chloé Martin", "chat", [[`${today}10:33`, "Our data has to stay in France. I only see Frankfurt and Dublin in the list. Will you add Paris?"]]),
  },
  {
    id: "invite", customer: "Mateo Vidal", subject: "Two invitations did not arrive", channel: "email", state: "answered", since: `${today}09:48`, owner: "Owen Adams",
    messages: talk("Mateo Vidal", "email", [
      [`${today}08:20`, "I invited 14 people, and two of them got no email."],
      [`${today}09:48`, "Sorry, Mateo. Two new invitations are on their way.", "Owen Adams"],
    ]),
  },
  {
    id: "limit", customer: "Greta Holm", subject: "How do I stop an agent at $50?", channel: "email", state: "answered", since: `${today}08:15`, owner: "Lena Hoff",
    messages: talk("Greta Holm", "email", [
      ["2027-03-16T19:30", "One run got more expensive than I wanted. Can I set a limit?"],
      [`${today}08:15`, "Yes. Open the agent, press Limits and type 50. It stops there and asks you first.", "Lena Hoff"],
    ]),
  },
  {
    id: "export", customer: "Luis Herrera", subject: "Logs from an old project", channel: "phone", state: "snoozed", since: "2027-03-16T15:10", until: "2027-03-18T09:00", owner: "Lena Hoff",
    messages: talk("Luis Herrera", "phone", [["2027-03-16T15:10", "Needs the logs of a project from 2025 for an audit. The platform team checks on Thursday if there is still a backup."]]),
  },
  {
    id: "code", customer: "Nora Klein", subject: "A discount code that does not work", channel: "chat", state: "closed", since: "2027-03-16T17:22", owner: "Paige Nash",
    messages: talk("Nora Klein", "chat", [
      ["2027-03-16T17:05", "The code from your webinar is not valid?"],
      ["2027-03-16T17:18", "The last letter is an O, not a zero.", "Paige Nash"],
      ["2027-03-16T17:22", "Ha, that was it. Thank you!"],
    ]),
  },
  {
    id: "thanks", customer: "Edward Finch", subject: "Thank you for the quick fix", channel: "email", state: "closed", since: "2027-03-16T14:40", owner: "Sam Ortiz",
    messages: talk("Edward Finch", "email", [["2027-03-16T14:40", "Our builds are fast again. Please tell the platform team that we are very happy."]]),
  },
];

/** Stands in for a live connection to your server. Three things happen, and then it is quiet. */
export function listenToTeam(tell: (event: InboxEvent) => void) {
  const steps: [seconds: number, event: InboxEvent][] = [
    [14, { type: "answered", id: "twice", message: { id: "live-1", from: "Paige Nash", isTeam: true, channel: "email", at: "2027-03-17T10:40", text: "Hi Daniel, you are right, and I am sorry. The second $140 is on its way back to your card." } }],
    [24, { type: "writing", id: "address", person: "Owen Adams" }],
    [
      40,
      {
        type: "new",
        question: {
          id: "live-2", customer: "Bea Lindner", subject: "Can you read our logs?", channel: "chat", state: "open", since: "2027-03-17T10:40",
          messages: [{ id: "live-3", from: "Bea Lindner", channel: "chat", at: "2027-03-17T10:40", text: "Our last three builds failed and I do not see why. Can you have a look at the logs?" }],
        },
      },
    ],
  ];
  const timers = steps.map(([seconds, event]) => setTimeout(() => tell(event), seconds * 1000));
  return () => timers.forEach(clearTimeout);
}

// The menu of the app. An icon is an SVG path on a 24 by 24 grid.
export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Projects", href: "#projects", icon: "M3 6h6l2 2.5h10V19H3z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Support", href: "#support", icon: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5.5A1.5 1.5 0 0 1 4 17.5zM20 13h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z" },
  { label: "Invoices", href: "#invoices", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];

/** {name} becomes the first name of the customer. */
export const savedAnswers = [
  { name: "Ask for a link", text: "Hi {name},\n\nThank you for writing. Could you send us a link to the project, and the time when it happened? Then we can help you right away." },
  { name: "It is fixed", text: "Hi {name},\n\nSorry about that. It is fixed now, and you do not need to change anything. Please load the page again and tell me if you still see it." },
  { name: "Money back", text: "Hi {name},\n\nYou can end your plan in your account, under Billing. In the first 30 days you get all of it back. The money is on your card after about 5 days." },
  { name: "Ask the platform team", text: "Hi {name},\n\nI asked our platform team to look at it. They answer within a day, and I will write to you as soon as I know more." },
];
