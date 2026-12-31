import type { ReactNode } from "react";
import { TiltFoil } from "@/components/presets/tilt-card";
import { cn } from "@/lib/utils";

/** The edge of a pressed seal: many small teeth. */
const edge = Array.from({ length: 96 }, (_, index) => {
  const angle = (index / 96) * Math.PI * 2;
  const away = index % 2 ? 50 : 46.5;
  return `${(50 + Math.cos(angle) * away).toFixed(2)}% ${(50 + Math.sin(angle) * away).toFixed(2)}%`;
}).join(",");

/** A silver seal. What you put in it stands in the middle. */
export function Seal({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("relative grid shrink-0 place-items-center text-neutral-900 *:col-start-1 *:row-start-1", className)}>
      <TiltFoil className="size-full" style={{ clipPath: `polygon(${edge})` }} />
      <span className="absolute inset-[10%] rounded-full border border-black/25" />
      <div className="relative">{children}</div>
    </div>
  );
}
