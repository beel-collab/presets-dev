import { DatePicker } from "@/components/presets/date-picker";
import { Field, FieldLabel } from "@/components/presets/field";

export default function DatePickerLocale() {
  return (
    <Field name="start" className="max-w-xs">
      <FieldLabel>Startdatum</FieldLabel>
      <DatePicker locale="de-DE" defaultValue="2027-03-01" placeholder="Datum eingeben" />
    </Field>
  );
}
