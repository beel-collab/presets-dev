import { Field, FieldLabel } from "@/components/presets/field";
import { PhoneInput } from "@/components/presets/phone-input";

export default function PhoneInputSavedNumber() {
  return (
    <Field name="support" className="max-w-sm">
      <FieldLabel>Support line</FieldLabel>
      <PhoneInput defaultValue="+33612345678" />
    </Field>
  );
}
