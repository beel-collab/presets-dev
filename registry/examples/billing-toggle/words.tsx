import { BillingToggle } from "@/components/presets/billing-toggle";

export default function BillingToggleWords() {
  return (
    <BillingToggle
      aria-label="Abrechnung"
      labels={{ monthly: "Monatlich", yearly: "Jährlich" }}
      saving="2 Monate gratis"
      name="billing"
      defaultValue="yearly"
    />
  );
}
