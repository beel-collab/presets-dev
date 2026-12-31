import { ChipGroup } from "@/components/presets/chip-group";

export default function ChipGroupRemove() {
  return (
    <ChipGroup
      aria-label="Languages"
      className="max-w-sm"
      mark="remove"
      defaultValue={["python"]}
      options={[
        { value: "typescript", label: "TypeScript" },
        { value: "python", label: "Python" },
        { value: "go", label: "Go" },
        { value: "rust", label: "Rust" },
        { value: "java", label: "Java" },
        { value: "ruby", label: "Ruby" },
        { value: "php", label: "PHP" },
        { value: "swift", label: "Swift", disabled: true },
      ]}
    />
  );
}
