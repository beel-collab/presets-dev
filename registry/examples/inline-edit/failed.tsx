"use client";

import { useRef } from "react";
import { InlineEdit } from "@/components/presets/inline-edit";

export default function InlineEditFailed() {
  const tries = useRef(0);

  return (
    <InlineEdit
      className="w-full max-w-xs text-base"
      label="Project name"
      defaultValue="Help agent"
      onSave={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        // The first try fails, the second one works.
        if (++tries.current % 2) throw new Error("No connection");
      }}
    />
  );
}
