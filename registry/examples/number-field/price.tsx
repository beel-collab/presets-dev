import { Field, FieldLabel } from "@/components/presets/field";
import { NumberField } from "@/components/presets/number-field";

export default function NumberFieldPrice() {
  return (
    <Field name="price" className="max-w-48">
      <FieldLabel>Price</FieldLabel>
      <NumberField defaultValue={24} min={0} step={0.5} locale="en-US" format={{ style: "currency", currency: "USD" }} />
    </Field>
  );
}
