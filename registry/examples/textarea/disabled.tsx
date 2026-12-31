import { Textarea } from "@/components/presets/textarea";

export default function TextareaDisabled() {
  return <Textarea disabled aria-label="Notes" defaultValue="This project is archived." className="max-w-sm" />;
}
