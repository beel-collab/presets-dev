"use client";

import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { MultiSelect, type MultiSelectItem } from "@/components/presets/multi-select";

const dot = (color: string) => <span aria-hidden="true" className={`mx-1 size-2 shrink-0 rounded-full ${color}`} />;

const labels: MultiSelectItem[] = [
  { value: "bug", label: "Bug", icon: dot("bg-chart-5") },
  { value: "design", label: "Design", icon: dot("bg-chart-4") },
  { value: "docs", label: "Docs", icon: dot("bg-primary") },
  { value: "mobile", label: "Mobile", icon: dot("bg-chart-3") },
  { value: "performance", label: "Performance", icon: dot("bg-chart-2") },
  { value: "translation", label: "Translation", icon: dot("bg-chart-6") },
];

// Replace these two with requests to your server. An Error that you throw shows its message in the list.
async function findLabels(text: string, signal: AbortSignal) {
  await new Promise((done) => setTimeout(done, 500));
  signal.throwIfAborted();
  return labels.filter((label) => label.label.toLowerCase().includes(text.toLowerCase()));
}

async function createLabel(name: string) {
  await new Promise((done) => setTimeout(done, 900));
  if (name.length > 24) throw new Error("A label can have up to 24 letters.");
  const label = { value: name.toLowerCase().replaceAll(" ", "-"), label: name, icon: dot("bg-muted-foreground") };
  labels.push(label);
  return label;
}

export default function MultiSelectCreate() {
  return (
    <Field name="labels" className="max-w-sm">
      <FieldLabel>Labels</FieldLabel>
      <MultiSelect
        items={labels.slice(0, 4)}
        search={findLabels}
        onCreate={createLabel}
        defaultValue={["design"]}
        placeholder="Add labels"
        searchPlaceholder="Search or create a label"
        empty="No label by that name."
      />
      <FieldDescription>Type a name that is not there yet to create it.</FieldDescription>
    </Field>
  );
}
