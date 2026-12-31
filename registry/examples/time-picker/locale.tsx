import { Field, FieldLabel } from "@/components/presets/field";
import { TimePicker } from "@/components/presets/time-picker";

export default function TimePickerLocale() {
  return (
    <Field name="alarm" className="max-w-40">
      <FieldLabel>Uhrzeit</FieldLabel>
      <TimePicker locale="de-DE" defaultValue="18:45" placeholder="Zeit" />
    </Field>
  );
}
