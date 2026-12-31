"use client";

import { useState } from "react";
import { Switch } from "@/components/presets/switch";

export default function SwitchControlled() {
  const [isPublic, setIsPublic] = useState(false);

  return (
    <div className="space-y-3 text-center text-sm">
      <label className="flex cursor-pointer items-center gap-3 font-medium">
        <Switch checked={isPublic} onCheckedChange={setIsPublic} />
        Public profile
      </label>
      <p className="text-muted-foreground">{isPublic ? "Anyone can see it." : "Only you can see it."}</p>
    </div>
  );
}
