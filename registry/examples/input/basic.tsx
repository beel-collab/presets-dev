import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function InputBasic() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <Field name="name">
        <FieldLabel>Full name</FieldLabel>
        <Input autoComplete="name" defaultValue="Lena Hoff" />
      </Field>
      <Field name="email">
        <FieldLabel>Work email</FieldLabel>
        <Input type="email" autoComplete="email" defaultValue="lena@presets.example" />
      </Field>
      <Field name="page">
        <FieldLabel>Public page</FieldLabel>
        <Input start="presets.example/" autoComplete="off" spellCheck={false} defaultValue="lena" />
        <FieldDescription>Clients open your page at this address.</FieldDescription>
      </Field>
    </div>
  );
}
