"use client";

import { LinkPreview } from "@/components/presets/link-preview";
import { pages } from "@/registry/examples/link-preview/sample";

// Stands in for a server that is slow, and for one that finds nothing.
const slow = () => new Promise<null>(() => {});
const nothing = async () => null;

export default function LinkPreviewStates() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <LinkPreview url="https://blog.presets.example/faster-builds" info={pages["https://blog.presets.example/faster-builds"]} />
      <LinkPreview url="https://status.presets.example/march-20" info={pages["https://status.presets.example/march-20"]} />
      <LinkPreview url="https://docs.presets.example/hooks" load={slow} />
      <LinkPreview url="https://old.presets.example/2019/launch-party" load={nothing} />
    </div>
  );
}
