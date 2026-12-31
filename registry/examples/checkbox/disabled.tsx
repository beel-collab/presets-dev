import { Checkbox } from "@/components/presets/checkbox";

export default function CheckboxDisabled() {
  return (
    <label className="flex items-center gap-3 text-sm font-medium">
      <Checkbox disabled defaultChecked />
      Receipts by email (always on)
    </label>
  );
}
