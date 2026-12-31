"use client";

import { AiCommand } from "@/components/presets/ai-command";
import { ask, firstTurn, groups, suggestions } from "./sample";

export default function AiCommandBasic() {
  // Stands in for your server.
  const confirm = () => new Promise<void>((done) => setTimeout(done, 700));
  return <AiCommand groups={groups} suggestions={suggestions} ask={ask} onConfirm={confirm} defaultTurns={[firstTurn]} className="max-w-2xl" />;
}
