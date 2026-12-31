import { Switch } from "@/components/presets/switch";

export default function SwitchDisabled() {
  return (
    <label className="flex items-center gap-3 text-sm font-medium">
      <Switch disabled defaultChecked />
      Security alerts (always on)
    </label>
  );
}
