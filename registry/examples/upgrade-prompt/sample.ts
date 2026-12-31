import type { CurrentPlan, Plan } from "@/components/presets/plan-comparison-sums";

// Sample content: a platform where teams deploy apps and agents. Prices are in cents, for one person, without tax.
export const plans: Plan[] = [
  { id: "team", name: "Team", month: 3000, year: 28800 },
  { id: "business", name: "Business", month: 5000, year: 48000 },
];
export const current: CurrentPlan = { plan: "team", period: "month", start: "2026-12-21", end: "2027-01-21" };
export const gets = ["What each agent and each day costs", "Up to 10 workspaces", "Sign in with company accounts", "Help by phone"];

/** The same in the dialog and in the card. */
export const account = { plans, current, to: "business", people: 8, today: "2026-12-23", taxRate: 1900, card: "4417" };

/** What people see when both workspaces of their plan are in use. */
export const thirdWorkspace = {
  name: "A third workspace",
  title: "Open your third workspace",
  text: "Your Team plan has room for two workspaces, and you use both.",
  limit: { label: "workspaces", used: 2, max: 2, next: 10 },
  gets: ["What each agent and each day costs", "Sign in with company accounts", "Help by phone"],
};

/** What the card for the agent cost says. */
export const agentCost = {
  name: "Agent cost",
  title: "See what each day costs",
  text: "Team shows how often your agents run. Business also adds up what they cost, day by day.",
  gets,
};
