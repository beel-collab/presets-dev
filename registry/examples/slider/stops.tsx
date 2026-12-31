import { Field, FieldLabel } from "@/components/presets/field";
import { Slider } from "@/components/presets/slider";

const effort = [
  { value: 0, label: "Quick" },
  { value: 1 },
  { value: 2, label: "Balanced" },
  { value: 3 },
  { value: 4, label: "Thorough" },
];

export default function SliderStops() {
  return (
    <Field name="effort" className="max-w-sm">
      <FieldLabel>Review effort</FieldLabel>
      <Slider defaultValue={2} max={4} marks={effort} valueLabel={false} />
    </Field>
  );
}
