"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ModelPicker } from "@/components/presets/model-picker";
import { models } from "./models";

export default function ModelPickerBasic() {
  const [choice, setChoice] = useState<{ model: string; effort?: string }>({ model: "claude-opus-5-6", effort: "medium" });

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-2">
      <p className="px-2 pt-1 pb-10 text-sm text-muted-foreground">Describe a task</p>
      <div className="flex items-center justify-between gap-2">
        <ModelPicker models={models} value={choice} onValueChange={setChoice} />
        <Button size="sm">Start</Button>
      </div>
    </div>
  );
}
