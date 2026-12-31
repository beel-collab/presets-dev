"use client";

import { ImageGeneration } from "@/components/presets/image-generation";
import { generate, wait } from "./sample";

export default function ImageGenerationEmpty() {
  // onKeep stands in for your server.
  return <ImageGeneration generate={generate} onKeep={() => wait(600)} ideas={["A calm background for our launch page", "A green forest for a blog post"]} className="max-w-2xl" />;
}
