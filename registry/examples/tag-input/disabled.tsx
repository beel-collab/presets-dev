import { TagInput } from "@/components/presets/tag-input";

export default function TagInputDisabled() {
  return <TagInput aria-label="Allowed domains" className="max-w-sm" defaultValue={["presets.dev", "presets.example"]} disabled />;
}
