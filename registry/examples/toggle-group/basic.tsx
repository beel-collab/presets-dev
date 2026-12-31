"use client";

import { type ReactNode, useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/presets/toggle-group";
import { cn } from "@/lib/utils";

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

const styles: { value: string; label: string; icon: ReactNode; className: string }[] = [
  { value: "bold", label: "Bold", icon: <Icon path="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />, className: "font-semibold" },
  { value: "italic", label: "Italic", icon: <Icon path="M10 5h7M7 19h7M14 5l-4 14" />, className: "italic" },
  { value: "underline", label: "Underline", icon: <Icon path="M7 4v6a5 5 0 0 0 10 0V4M6 20h12" />, className: "underline underline-offset-4" },
];

const sides = [
  { value: "left", label: "Align left", icon: <Icon path="M4 6h16M4 12h10M4 18h13" />, className: "text-left" },
  { value: "center", label: "Align center", icon: <Icon path="M4 6h16M7 12h10M5.5 18h13" />, className: "text-center" },
  { value: "right", label: "Align right", icon: <Icon path="M4 6h16M10 12h10M7 18h13" />, className: "text-right" },
];

export default function ToggleGroupBasic() {
  const [style, setStyle] = useState<string[]>(["bold", "italic"]);
  const [side, setSide] = useState<string[]>(["left"]);

  return (
    <div className="w-full max-w-sm rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex gap-2 border-b p-2.5">
        <ToggleGroup aria-label="Text style" multiple value={style} onValueChange={setStyle}>
          {styles.map(({ value, label, icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label}>
              {icon}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup aria-label="Alignment" required value={side} onValueChange={setSide}>
          {sides.map(({ value, label, icon }) => (
            <ToggleGroupItem key={value} value={value} aria-label={label}>
              {icon}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p
        className={cn(
          "p-4 text-pretty leading-relaxed",
          [...styles, ...sides].filter(({ value }) => style.includes(value) || side.includes(value)).map(({ className }) => className),
        )}
      >
        The new office opens on Monday. Lena has your keys at the front desk.
      </p>
    </div>
  );
}
