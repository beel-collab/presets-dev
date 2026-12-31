import { Button } from "@/components/presets/button";
import { CostCalculator } from "@/components/presets/cost-calculator";

export default function CostCalculatorOne() {
  return (
    <CostCalculator
      title="Sum up every support call"
      models={[
        { id: "small", name: "Presets Small", price: { read: 0.4, write: 1.6 } },
        { id: "large", name: "Presets Large", price: { read: 3, write: 15 } },
      ]}
      defaultUse={{ people: 35, messages: 12, question: 2400, answer: 90, reads: 0 }}
      days={21}
      tokensPerWord={1.9}
      currency="EUR"
      locale="de-DE"
    >
      <Button variant="secondary">Set a limit</Button>
    </CostCalculator>
  );
}
