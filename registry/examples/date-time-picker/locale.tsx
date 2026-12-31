import { DateTimePicker } from "@/components/presets/date-time-picker";
import { Field, FieldLabel } from "@/components/presets/field";

export default function DateTimePickerLocale() {
  return (
    <Field name="reminder" className="max-w-118.5">
      <FieldLabel>Erinnerung</FieldLabel>
      <DateTimePicker locale="de-DE" step={15} defaultValue="2027-03-01T18:45" placeholder="Tag und Uhrzeit" />
    </Field>
  );
}
