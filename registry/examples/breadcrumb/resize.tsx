"use client";

import { useState } from "react";
import { Breadcrumb } from "@/components/presets/breadcrumb";
import { Slider } from "@/components/presets/slider";

const items = [
  { title: "Files", href: "#files", icon: <Folder /> },
  { title: "Finance", href: "#finance" },
  { title: "2026", href: "#2026" },
  { title: "Fourth quarter", href: "#fourth-quarter" },
  { title: "Reports", href: "#reports" },
  { title: "Notes from the budget meeting with the whole team.pdf", href: "#notes" },
];

export default function BreadcrumbResize() {
  const [width, setWidth] = useState(100);

  return (
    <div className="w-full max-w-3xl space-y-8">
      <div style={{ width: `${width}%` }} className="min-w-40 rounded-md border bg-card px-3 py-2">
        <Breadcrumb aria-label="Folder path" items={items} />
      </div>
      <Slider aria-label="Width" value={width} onValueChange={(value) => setWidth(Number(value))} min={20} max={100} className="max-w-60" />
    </div>
  );
}

function Folder() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 6h6l2 2.5h10V19H3V6Z" />
    </svg>
  );
}
