"use client";

import { useState } from "react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/presets/card";
import { CommitGraph } from "@/components/presets/commit-graph";
import { commits } from "./sample";

export default function CommitGraphBasic() {
  const [selected, setSelected] = useState("9d3b6e24c0");
  return (
    <Card className="w-full max-w-3xl gap-4 p-3 pt-4">
      <CardHeader className="px-3">
        <CardTitle>agent-runner</CardTitle>
        <CardDescription>One branch is still open, two went into main this week</CardDescription>
      </CardHeader>
      <CommitGraph label="Changes in agent-runner" commits={commits} selected={selected} onSelect={setSelected} />
    </Card>
  );
}
