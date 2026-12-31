"use client";

import { SplitButton } from "@/components/presets/split-button";

const actions = [
  { id: "csv", label: "Export CSV", icon: <Icon path="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7" /> },
  { id: "pdf", label: "Export PDF", icon: <Icon path="M6 3h8l5 5v13H6zM14 3v5h5" /> },
  { id: "mail", label: "Send it to me every Monday", icon: <Icon path="M4 6h16v12H4zM4 7l8 6 8-6" /> },
];

export default function SplitButtonLooks() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4">
      <SplitButton size="sm" variant="secondary" actions={actions} onRun={() => {}} />
      <SplitButton variant="outline" actions={actions} onRun={() => {}} />
      <SplitButton size="lg" actions={actions} onRun={() => {}} />
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
