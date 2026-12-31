import { ExpandingSelect } from "@/components/presets/expanding-select";
import { Field, FieldLabel } from "@/components/presets/field";
import { Bars } from "./icons";

const priorities = [
  { value: "low", label: "Low", icon: <Bars count={1} /> },
  { value: "medium", label: "Medium", icon: <Bars count={2} /> },
  { value: "high", label: "High", icon: <Bars count={3} /> },
];

export default function ExpandingSelectPriority() {
  return (
    <Field name="priority" className="w-full max-w-xs flex-row items-center justify-between">
      <FieldLabel>Priority</FieldLabel>
      <ExpandingSelect options={priorities} defaultValue="medium" />
    </Field>
  );
}
