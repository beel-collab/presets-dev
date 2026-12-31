import { Field, FieldLabel } from "@/components/presets/field";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";

export default function RadioCardsBasic() {
  return (
    <Field name="delivery" className="max-w-md gap-3">
      <FieldLabel>Delivery</FieldLabel>
      <RadioCards defaultValue="standard">
        <RadioCard value="standard" title="Standard" description="Arrives in 4 to 6 days." aside="Free" />
        <RadioCard value="express" title="Express" description="Arrives in 1 or 2 days. Not on weekends." aside="$12" />
        <RadioCard value="pickup" title="Pick up in store" description="Presets Vienna, open until 8 pm. We keep it for a week." aside="Free" />
      </RadioCards>
    </Field>
  );
}
