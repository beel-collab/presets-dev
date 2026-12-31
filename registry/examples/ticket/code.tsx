import { makeQrCode } from "@/components/presets/two-factor-setup-qr";
import { cn } from "@/lib/utils";

/** A QR code that can be scanned. Always dark on white, because many scanners cannot read a light code on a dark page. */
export function Code({ text, label, className }: { text: string; label: string; className?: string }) {
  const rows = makeQrCode(text);
  const path = rows.map((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("");
  return (
    <svg viewBox={`-2 -2 ${rows.length + 4} ${rows.length + 4}`} shapeRendering="crispEdges" fill="currentColor" role="img" aria-label={label} className={cn("size-32 rounded-lg bg-white text-black", className)}>
      <path d={path} />
    </svg>
  );
}
