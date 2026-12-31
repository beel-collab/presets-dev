import { ChipGroup } from "@/components/presets/chip-group";

export default function ChipGroupOne() {
  return (
    <ChipGroup
      aria-label="Posted"
      className="max-w-md"
      multiple={false}
      defaultValue={["week"]}
      options={[
        { value: "day", label: "Last 24 hours" },
        { value: "week", label: "This week" },
        { value: "month", label: "This month" },
      ]}
    />
  );
}
