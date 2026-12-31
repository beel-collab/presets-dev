"use client";

import { UpgradePrompt } from "@/components/presets/upgrade-prompt";
import { account, thirdWorkspace } from "./sample";

// Stands in for your server. It takes a moment and always works.
const upgrade = () => new Promise((resolve) => setTimeout(resolve, 1000));

export default function UpgradePromptCard() {
  return (
    <div className="w-full max-w-3xl">
      <UpgradePrompt billingHref="#billing" {...account} {...thirdWorkspace} onUpgrade={upgrade} />
    </div>
  );
}
