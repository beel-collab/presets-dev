import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";

const plans = [
  { value: "free", label: "Free" },
  { value: "team", label: "Team" },
];

export default function SelectDisabled() {
  return (
    <Select items={plans} defaultValue="free" disabled>
      <SelectTrigger aria-label="Plan" className="max-w-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {plans.map((plan) => (
          <SelectItem key={plan.value} value={plan.value}>
            {plan.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
