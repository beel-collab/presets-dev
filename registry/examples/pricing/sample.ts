import type { PricingPlan } from "@/components/presets/pricing";

// Sample content: a tool that plans releases. Prices are for one month, in cents.
export const releasePlans: PricingPlan[] = [
  { name: "Free", description: "For trying things out.", monthly: 0, features: ["1 project", "2 people", "Community support"], action: { label: "Start for free", href: "#pricing" } },
  {
    name: "Team",
    description: "For small teams that ship every week.",
    monthly: 3000,
    yearly: 2400,
    features: ["Unlimited projects", "10 people", "Version history for 90 days", "Email support"],
    action: { label: "Choose Team", href: "#pricing" },
    highlight: "Most popular",
  },
  { name: "Business", description: "For companies that need more control.", monthly: 8000, yearly: 6400, features: ["Everything in Team", "50 people", "Single sign-on", "Priority support"], action: { label: "Choose Business", href: "#pricing" } },
];
