import type { MatrixGroup } from "@/components/presets/plan-matrix";

export const plans = [
  { name: "Solo", price: "Free" },
  { name: "Studio", price: "$18 a month per person" },
  { name: "Agency", price: "$32 a month per person" },
];

export const groups: MatrixGroup[] = [
  {
    title: "Projects",
    rows: [
      { label: "Active projects", values: ["3", "No limit", "No limit"] },
      { label: "Time tracking", values: [true, true, true] },
      { label: "Budgets", hint: "Tells you before a project costs too much", values: [false, true, true] },
      { label: "Plans for the whole team", values: [false, false, true] },
    ],
  },
  {
    title: "Clients",
    rows: [
      { label: "Client pages", values: ["1", "20", "No limit"] },
      { label: "Comments from clients", values: [true, true, true] },
      { label: "Your own logo", values: [false, true, true] },
    ],
  },
  {
    title: "Security",
    rows: [
      { label: "Sign in with two steps", values: [true, true, true] },
      { label: "Single sign-on", values: [false, false, true] },
      { label: "Activity log", values: [false, "30 days", "1 year"] },
    ],
  },
];
