"use client";

import { useState } from "react";
import { FlowDiagram, type FlowLink, type FlowNode } from "@/components/presets/flow-diagram";

const nodes: FlowNode[] = [
  { id: "record", label: "Recording", detail: "42 minutes" },
  { id: "words", label: "Words", detail: "Written down" },
  { id: "people", label: "Speakers", detail: "4 found" },
  { id: "summary", label: "Summary", detail: "Being written" },
  { id: "check", label: "Check", detail: "Goes back when unsure" },
  { id: "mail", label: "Mail", detail: "To 6 people" },
];
const links: FlowLink[] = [
  { from: "record", to: "words", state: "idle" },
  { from: "record", to: "people", state: "idle" },
  { from: "words", to: "summary", state: "moving" },
  { from: "people", to: "summary", state: "moving" },
  { from: "summary", to: "check" },
  { from: "check", to: "summary" },
  { from: "check", to: "mail" },
  { from: "record", to: "mail" },
];

export default function FlowDiagramChoose() {
  const [selected, setSelected] = useState("summary");
  return (
    <div className="w-full space-y-6">
      <FlowDiagram label="From a recording to a mail" nodes={nodes} links={links} selected={selected} onSelect={setSelected} />
      <p className="text-center text-sm text-muted-foreground">Open: {nodes.find(({ id }) => id === selected)?.label}</p>
    </div>
  );
}
