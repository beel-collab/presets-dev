import type { ModelOption } from "@/components/presets/model-picker";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const efforts = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

/** Sample models. Replace them with the ones your app offers. */
export const models: ModelOption[] = [
  { value: "claude-opus-5-6", name: "Claude Opus 5.6", icon: <AppLogo app="claude" />, goodAt: "Long tasks and difficult code", efforts },
  { value: "claude-sonnet-5-6", name: "Claude Sonnet 5.6", icon: <AppLogo app="claude" />, goodAt: "Everyday work", efforts },
  { value: "gpt-6.2-sol", name: "GPT-6.2 Sol", icon: <AppLogo app="openai" />, goodAt: "Everyday coding and writing", efforts },
  { value: "gemini-3.6-flash", name: "Gemini 3.6 Flash", icon: <AppLogo app="gemini" />, goodAt: "Quick answers and long files", efforts },
];
