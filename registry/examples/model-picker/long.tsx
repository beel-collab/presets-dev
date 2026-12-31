import { type ModelOption, ModelPicker } from "@/components/presets/model-picker";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import { models } from "./models";

const more: ModelOption[] = [
  { value: "claude-fable-5-2", name: "Claude Fable 5.2", icon: <AppLogo app="claude" />, goodAt: "The hardest problems" },
  { value: "claude-haiku-5-5", name: "Claude Haiku 5.5", icon: <AppLogo app="claude" />, goodAt: "Short answers, sorting and tagging" },
  { value: "gpt-6-luna", name: "GPT-6 Luna", icon: <AppLogo app="openai" />, goodAt: "Small tasks, many times" },
  { value: "gemini-3.1-pro", name: "Gemini 3.1 Pro", icon: <AppLogo app="gemini" />, goodAt: "Photos, scans and charts" },
  { value: "mistral-large", name: "Mistral Large", icon: <AppLogo app="mistral" />, goodAt: "Text in many languages", disabledReason: "Your team turned this off" },
];

export default function ModelPickerLong() {
  return <ModelPicker variant="secondary" models={[...models, ...more]} defaultValue={{ model: "claude-sonnet-5-6", effort: "high" }} />;
}
