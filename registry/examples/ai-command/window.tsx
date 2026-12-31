"use client";

import { AiCommandDialog } from "@/components/presets/ai-command";
import { Button } from "@/components/presets/button";
import { Kbd } from "@/components/presets/kbd";
import { ask, groups, suggestions } from "./sample";

export default function AiCommandWindow() {
  // Stands in for your server.
  const confirm = () => new Promise<void>((done) => setTimeout(done, 700));
  return (
    <AiCommandDialog
      groups={groups}
      suggestions={suggestions}
      ask={ask}
      onConfirm={confirm}
      trigger={
        <Button variant="secondary" className="w-72 max-w-full justify-between pe-2 font-normal text-muted-foreground *:first:w-full">
          Search or ask <Kbd keys="mod+k" className="ms-auto" />
        </Button>
      }
    />
  );
}
