import type { Plan } from "@/components/presets/roadmap-plan";

// Sample content: a software team that brings its agents to all customers.
export const today = "2027-03-10";
export const people = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Mira Solberg"];

export const samplePlans: Plan[] = [
  { id: "design", group: "Product", name: "Design the approval step", lead: "Lena Hoff", start: "2027-02-01", end: "2027-03-05", done: 100, after: [] },
  { id: "approve", group: "Product", name: "Build the approval step", lead: "Paige Nash", start: "2027-02-22", end: "2027-03-26", done: 60, after: [] },
  { id: "beta", group: "Product", name: "Private beta", lead: "Sam Ortiz", start: "2027-03-29", end: "2027-04-09", done: 0, after: ["design", "approve"] },
  { id: "fixes", group: "Product", name: "Fix what the beta found", lead: "Paige Nash", start: "2027-04-19", end: "2027-05-07", done: 0, after: ["beta"] },
  { id: "sandbox", group: "Platform", name: "A sandbox for every run", lead: "Owen Adams", start: "2027-02-08", end: "2027-03-19", done: 70, after: [] },
  { id: "limits", group: "Platform", name: "Limits for each account", lead: "Mira Solberg", start: "2027-03-01", end: "2027-03-24", done: 40, after: [] },
  { id: "servers", group: "Platform", name: "Move runs to new servers", lead: "Mira Solberg", start: "2027-03-29", end: "2027-04-16", done: 0, after: ["sandbox", "limits"] },
  { id: "load", group: "Platform", name: "Load tests", lead: "Owen Adams", start: "2027-04-19", end: "2027-05-21", done: 0, after: ["servers"] },
  { id: "regions", group: "Platform", name: "Roll out to all regions", lead: "Mira Solberg", start: "2027-06-07", end: "2027-06-18", done: 0, after: ["load"] },
  { id: "price", group: "Pricing", name: "Price for one run", lead: "Sam Ortiz", start: "2027-02-15", end: "2027-03-08", done: 80, after: [] },
  { id: "offer", group: "Pricing", name: "Offer for beta teams", lead: "Sam Ortiz", start: "2027-04-12", end: "2027-05-02", done: 0, after: ["price", "beta"] },
  { id: "billing", group: "Pricing", name: "Runs on the invoice", lead: "Lena Hoff", start: "2027-05-03", end: "2027-06-17", done: 0, after: ["offer"] },
  { id: "guides", group: "Docs", name: "Write 20 guides", lead: "Paige Nash", start: "2027-03-08", end: "2027-04-09", done: 15, after: [] },
  { id: "check", group: "Docs", name: "Try every example", lead: "Owen Adams", start: "2027-05-24", end: "2027-06-04", done: 0, after: ["guides", "load"] },
  { id: "rules", group: "Safety", name: "What agents may do", lead: "Lena Hoff", start: "2027-03-29", end: "2027-04-30", done: 0, after: ["sandbox"] },
  { id: "testers", group: "Safety", name: "Find 40 testers", lead: "Paige Nash", start: "2027-04-12", end: "2027-05-21", done: 0, after: [] },
  { id: "attack", group: "Safety", name: "Attack test", lead: "Lena Hoff", start: "2027-05-31", end: "2027-06-11", done: 0, after: ["rules", "testers"] },
  { id: "open", group: "Launch", name: "Launch week", lead: "Lena Hoff", start: "2027-06-21", end: "2027-06-25", done: 0, after: ["regions", "billing", "attack"], isFixed: true },
];
