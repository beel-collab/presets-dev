import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Switch } from "@/components/presets/switch";

export default function FieldSwitch() {
  return (
    <Field className="max-w-sm flex-row items-center justify-between gap-6">
      <div className="space-y-1.5">
        <FieldLabel>Weekly summary</FieldLabel>
        <FieldDescription>Get an email every Monday.</FieldDescription>
      </div>
      <Switch name="summary" defaultChecked />
    </Field>
  );
}
