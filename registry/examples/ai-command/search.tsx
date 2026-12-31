"use client";

import { AiCommand } from "@/components/presets/ai-command";
import { ask, groups, suggestions } from "./sample";

export default function AiCommandSearch() {
  return <AiCommand groups={groups} suggestions={suggestions} ask={ask} className="max-w-2xl" />;
}
