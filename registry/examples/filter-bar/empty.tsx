import { FilterBar } from "@/components/presets/filter-bar";

export default function FilterBarEmpty() {
  return (
    <FilterBar
      className="max-w-md"
      aria-label="Filter deployments"
      fields={[
        { id: "status", label: "Status", type: "options", options: ["Live", "Building", "Failed"].map((label) => ({ value: label, label })) },
        { id: "time", label: "Build time", type: "number", unit: "min" },
        { id: "branch", label: "Branch", type: "text" },
      ]}
    />
  );
}
