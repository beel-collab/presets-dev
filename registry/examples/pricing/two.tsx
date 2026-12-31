import { Pricing } from "@/components/presets/pricing";

export default function PricingTwo() {
  return (
    <Pricing
      title="One price, or let’s talk"
      plans={[
        { name: "Shop", description: "For one shop and its online store.", monthly: 1950, features: ["Unlimited orders", "3 people", "Answers within a day"], action: { label: "Choose Shop", href: "#shop" } },
        { name: "Chain", description: "For five shops or more.", price: "Let’s talk", features: ["Everything in Shop", "A person who knows you", "Your own contract"], action: { label: "Write to us", href: "#contact" } },
      ]}
    />
  );
}
