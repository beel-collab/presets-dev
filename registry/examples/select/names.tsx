import { Field, FieldLabel } from "@/components/presets/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";

const statuses = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "In progress" },
  { value: "review", label: "In review" },
  { value: "done", label: "Done" },
];

export default function SelectNames() {
  return (
    <Field name="status" className="max-w-52">
      <FieldLabel>Status</FieldLabel>
      <Select items={statuses}>
        <SelectTrigger>
          <SelectValue placeholder="Choose a status" />
        </SelectTrigger>
        <SelectContent>
          {statuses.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  );
}
