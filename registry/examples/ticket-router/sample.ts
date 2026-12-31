import type { RouterLesson, RouterTeam, RouterTicket } from "@/components/presets/ticket-router";

export const teams: RouterTeam[] = [
  { id: "money", name: "Payments" },
  { id: "deploy", name: "Deployments" },
  { id: "help", name: "Product help" },
];

export const tickets: RouterTicket[] = [
  {
    id: "1",
    subject: "Build failed, and I paid twice?",
    from: "Marta Lindgren",
    at: "9:41 AM",
    text: "Hello, our build from this morning failed. And when I looked at my account I saw that you took the 64 dollars two times. Can you look into both?",
    team: null,
    sure: 0.48,
    why: "It is about two things: a payment that came twice, and a build that failed.",
    guesses: [
      { team: "money", sure: 0.48 },
      { team: "deploy", sure: 0.44 },
    ],
  },
  { id: "2", subject: "Can you call me?", from: "Jonas Weber", at: "9:36 AM", text: "Please call me back today, it is about my project.", team: null, sure: 0.35, why: "It does not say what is wrong with the project.", guesses: [{ team: "deploy", sure: 0.35 }, { team: "help", sure: 0.3 }] },
  { id: "3", subject: "Invoice with our company name", from: "Julia Brandt", at: "9:30 AM", text: "Could you send invoice 2291 again, with Harbor Finance as the name?", team: "money", sure: 0.97, why: "It asks for an invoice." },
  { id: "4", subject: "Why is my build still waiting?", from: "David Stern", at: "9:22 AM", text: "It should have started 20 minutes ago. The page still says that it is in line.", team: "deploy", sure: 0.96, why: "It is about a build that is late." },
  { id: "5", subject: "The logs jump while I read them", from: "Lucy Turner", at: "9:15 AM", text: "Is that normal? They stand still when nothing is running.", team: "help", sure: 0.93, why: "It asks how a part of the product should work." },
  { id: "6", subject: "My discount code does not work", from: "Mara Lind", at: "9:02 AM", text: "The code from your email says that it is not valid.", team: "money", sure: 0.81, why: "A discount code is about the price." },
  { id: "7", subject: "New domain for our docs", from: "Theo Brandt", at: "8:55 AM", text: "We have a new name since last week. Can the old address still work?", team: "deploy", sure: 0.91, why: "It is about the address of a site that is live." },
  { id: "8", subject: "Which plan has single sign-on?", from: "Rita Campos", at: "8:47 AM", text: "We are 40 people, and I cannot find it in the settings.", team: "help", sure: 0.89, why: "It asks where a part of the product is." },
];

export const lessons: RouterLesson[] = [{ id: "old", text: "Questions about a tax number go to Payments, not to Product help." }];

const learned: Record<string, string> = {
  1: "When somebody paid twice, that comes first, also when a build failed.",
  6: "A discount code that does not work goes to Product help, not to Payments.",
};

// Stands in for your server. A real one gives the sentence to the AI with the next messages.
export async function moveTicket(ticket: string, team: string | null) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  const isKnown = (ticket === "1" && team === "money") || (ticket === "6" && team === "help");
  const name = teams.find(({ id }) => id === team)?.name;
  const subject = tickets.find(({ id }) => id === ticket)?.subject;
  return team ? { lesson: { id: `${ticket}-${team}`, text: isKnown ? learned[ticket] : `Messages like “${subject}” go to ${name}.` } } : {};
}
// Stands in for your server.
export const forgetLesson = () => new Promise((resolve) => setTimeout(resolve, 400));
