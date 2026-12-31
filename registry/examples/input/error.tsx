import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function InputError() {
  return (
    <Field name="email" invalid className="max-w-sm">
      <FieldLabel>Work email</FieldLabel>
      <Input type="email" autoComplete="email" defaultValue="owen@presets" />
      <FieldError match>Enter a full email, like owen@presets.example.</FieldError>
    </Field>
  );
}
