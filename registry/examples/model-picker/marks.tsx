import { type ModelOption, ModelPicker } from "@/components/presets/model-picker";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const icon = <AppLogo app="claude" />;

// Speed and price only compare these three with each other.
const models: ModelOption[] = [
  { value: "claude-opus-5-6", name: "Claude Opus 5.6", icon, goodAt: "Long tasks and difficult code", speed: 1, price: 3 },
  { value: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", icon, goodAt: "Everyday work", speed: 2, price: 2 },
  { value: "claude-haiku-5-5", name: "Claude Haiku 5.5", icon, goodAt: "Short answers, sorting and tagging", speed: 3, price: 1 },
];

export default function ModelPickerMarks() {
  return <ModelPicker variant="secondary" models={models} defaultValue={{ model: "claude-sonnet-5-6" }} />;
}
