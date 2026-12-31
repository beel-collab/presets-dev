"use client";

import { PlanComparison } from "@/components/presets/plan-comparison";
import type { PlanFeature } from "@/components/presets/plan-comparison-changes";
import type { CurrentPlan, Plan } from "@/components/presets/plan-comparison-sums";

// Sample content: a platform where teams deploy their apps. Prices are in cents, without tax.
const plans: Plan[] = [
  { id: "starter", name: "Starter", month: 1900, year: 19000 },
  { id: "team", name: "Team", month: 4900, year: 49000 },
  { id: "business", name: "Business", month: 12900, year: 129000 },
];
const people = (count: number) => (count === 1 ? "1 person" : `${count} people`);
const features: PlanFeature[] = [
  { label: "People who can deploy", values: { starter: 1, team: 10, business: null }, used: 6, tooMany: (count) => `${people(count)} can no longer sign in.` },
  { label: "Projects", values: { starter: 3, team: 20, business: 100 }, used: 4, tooMany: (count) => `${count === 1 ? "1 project gets" : `${count} projects get`} no new versions.` },
  { label: "Agent runs each month", values: { starter: 100, team: 1000, business: 10000 }, used: 640, tooMany: () => "After that, agents wait for the next month." },
  { label: "Your own domain", values: { starter: true, team: true, business: true } },
  { label: "A preview of every change", values: { starter: false, team: true, business: true } },
  { label: "Back to an older version", values: { starter: false, team: true, business: true } },
  { label: "Sign in with company accounts", values: { starter: false, team: false, business: true } },
  { label: "Help by phone", values: { starter: false, team: false, business: true } },
];
const current: CurrentPlan = { plan: "team", period: "month", start: "2026-12-09", end: "2027-01-09" };

// Stands in for your server. It takes a moment and always works.
const wait = () => new Promise((resolve) => setTimeout(resolve, 900));

export default function PlanComparisonBasic() {
  return <PlanComparison plans={plans} features={features} current={current} today="2026-12-23" taxRate={825} onChangePlan={wait} onKeepPlan={wait} />;
}
