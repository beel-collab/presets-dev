import { NumberField } from "@/components/presets/number-field";

export default function NumberFieldDisabled() {
  return <NumberField disabled defaultValue={5} aria-label="Seats" className="max-w-40" />;
}
