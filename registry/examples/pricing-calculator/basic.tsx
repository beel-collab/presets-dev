import { PricingCalculator } from "@/components/presets/pricing-calculator";
import type { CalculatorPlan, Use } from "@/components/presets/pricing-calculator-sums";

// Sample content: a tool that plans delivery rounds. Prices are in cents, for one month.
const uses: Use[] = [
  { name: "drivers", one: "driver", min: 1, max: 40, step: 1, start: 8 },
  { name: "deliveries", one: "delivery", min: 0, max: 15000, step: 100, start: 2600, metered: true },
];
const plans: CalculatorPlan[] = [
  { name: "Van", month: 1900, year: 1500, uses: [{ included: 1, month: 1000, year: 800, pack: 1, most: 12 }, { included: 1000, month: 400, year: 400, pack: 100 }] },
  { name: "Crew", month: 9900, year: 8200, uses: [{ included: 5, month: 800, year: 650, pack: 1 }, { included: 2000, month: 300, year: 300, pack: 100 }] },
  { name: "Depot", month: 24900, year: 20700, uses: [{ included: 20, month: 600, year: 500, pack: 1 }, { included: 10000, month: 200, year: 200, pack: 100 }] },
];

export default function PricingCalculatorBasic() {
  return <PricingCalculator signUpHref="#sign-up" contactHref="#contact" uses={uses} plans={plans} />;
}
