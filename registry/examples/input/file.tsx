import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function InputFile() {
  return (
    <Field name="contract" className="max-w-sm">
      <FieldLabel>Signed contract</FieldLabel>
      <Input type="file" accept="application/pdf" />
      <FieldDescription>A PDF, up to 10 MB.</FieldDescription>
    </Field>
  );
}
