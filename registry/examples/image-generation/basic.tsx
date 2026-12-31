"use client";

import { ImageGeneration } from "@/components/presets/image-generation";
import { firstRound, generate, wait } from "./sample";

export default function ImageGenerationBasic() {
  // onKeep stands in for your server.
  return <ImageGeneration generate={generate} onKeep={() => wait(600)} defaultRounds={[firstRound]} className="max-w-3xl" />;
}
