"use client";

import { ImageGeneration } from "@/components/presets/image-generation";
import { changedRound, firstRound, generate } from "./sample";

export default function ImageGenerationChanged() {
  return (
    <ImageGeneration
      generate={generate}
      defaultRounds={[firstRound, changedRound]}
      // Always fails here, so you can see what people see.
      onKeep={() => Promise.reject(new Error("No connection"))}
      className="max-w-3xl"
    />
  );
}
