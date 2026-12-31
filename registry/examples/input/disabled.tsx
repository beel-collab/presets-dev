import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function InputDisabled() {
  return (
    <Field name="address" disabled className="max-w-sm">
      <FieldLabel>Workspace address</FieldLabel>
      <Input start="https://" defaultValue="presets.example.com" />
      <FieldDescription>Only an owner can change this.</FieldDescription>
    </Field>
  );
}
