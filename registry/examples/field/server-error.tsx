import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function FieldServerError() {
  return (
    <Field invalid className="max-w-xs">
      <FieldLabel>Username</FieldLabel>
      <Input name="username" defaultValue="sam" />
      <FieldError match>That username is taken. Try another.</FieldError>
    </Field>
  );
}
