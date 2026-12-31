import type { OnboardingStep } from "@/components/presets/onboarding-steps";
import { AgentsPicture, ConnectPicture, ReadyPicture, TellPicture } from "./pictures";

export const steps: OnboardingStep[] = [
  { title: "Connect your code", text: "Choose the repositories your agents may read. You can change this at any time.", picture: <ConnectPicture /> },
  { title: "Choose your agents", text: "Use the ones you already pay for. Each one gets its own role.", picture: <AgentsPicture /> },
  { title: "Hear from them in Slack", text: "They write when a change is ready, or when they need an answer.", picture: <TellPicture /> },
  { title: "Your first task is running", text: "We gave it a small one, so you can see how it goes.", picture: <ReadyPicture /> },
];
