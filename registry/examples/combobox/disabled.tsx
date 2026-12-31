"use client";

import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";

export default function ComboboxDisabled() {
  return (
    <Combobox items={["Free", "Team"]} defaultValue="Free" disabled>
      <ComboboxInput aria-label="Plan" className="max-w-xs" />
      <ComboboxContent>{(plan: string) => <ComboboxItem value={plan}>{plan}</ComboboxItem>}</ComboboxContent>
    </Combobox>
  );
}
