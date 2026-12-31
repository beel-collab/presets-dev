import { Pricing } from "@/components/presets/pricing";

export default function PricingOnce() {
  return (
    <Pricing
      title="Three dinners for a group"
      text="Everybody at the table has the same one."
      plans={[
        { name: "Short", description: "For an evening that starts here and goes on elsewhere.", amount: 5200, per: "per person", features: ["Three courses", "Water and coffee"], action: { label: "Ask for Short", href: "#short" } },
        { name: "Long", description: "The one most groups take.", amount: 7800, per: "per person", highlight: "Most asked for", features: ["Five courses", "Water and coffee", "A glass to start"], action: { label: "Ask for Long", href: "#long" } },
        { name: "The whole house", description: "All rooms, with the doors closed to others.", amount: 240000, per: "per evening", features: ["Up to 30 people", "A menu you plan with us", "Until midnight"], action: { label: "Ask for the house", href: "#house" } },
      ]}
    >
      With tax. Drinks are extra.
    </Pricing>
  );
}
