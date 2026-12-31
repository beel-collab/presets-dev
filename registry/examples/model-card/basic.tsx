"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ModelCard } from "@/components/presets/model-card";
import { models } from "./sample";

export default function ModelCardBasic() {
  const [isUsed, setIsUsed] = useState(false);
  return (
    <ModelCard model={models[0]} others={models} usage={{ read: 1500, write: 500 }}>
      <Button variant={isUsed ? "secondary" : "default"} aria-pressed={isUsed} onClick={() => setIsUsed(!isUsed)}>
        {isUsed ? "Medium is in use" : "Use Medium"}
      </Button>
    </ModelCard>
  );
}
