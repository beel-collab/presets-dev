"use client";

import { useMemo } from "react";
import { Skeleton } from "@/components/presets/skeleton";
import { makeQrCode } from "@/components/presets/two-factor-setup-qr";
import { cn } from "@/lib/utils";

interface QrPictureProps {
  /** Null while it loads. */
  text: string | null;
  /** The picture has done its work. It closes to a point, and a check takes its place. */
  confirmed: boolean;
  className?: string;
}

export function QrPicture({ text, confirmed, className }: QrPictureProps) {
  const qr = useMemo(() => {
    if (!text) return null;
    const rows = makeQrCode(text);
    // One shape for each run of dark squares keeps the drawing small.
    const path = rows.map((row, y) => [...row.map(Number).join("").matchAll(/1+/g)].map((run) => `M${run.index} ${y}h${run[0].length}v1h-${run[0].length}z`).join("")).join("");
    return { size: rows.length, path };
  }, [text]);

  if (!qr) return <Skeleton className={cn("size-48 rounded-xl", className)} />;

  const move = "transition-[clip-path] ease-[cubic-bezier(0.6,0,0.2,1)] motion-reduce:transition-none";
  return (
    // Always dark on white, in both themes. Many apps cannot read a light code on a dark page.
    <div className={cn("relative size-48 shrink-0 overflow-hidden rounded-xl border bg-white text-black", className)}>
      <svg
        viewBox={`-4 -4 ${qr.size + 8} ${qr.size + 8}`}
        shapeRendering="crispEdges"
        fill="currentColor"
        role="img"
        aria-label="QR code for your authenticator app"
        className={cn("size-full duration-350", move, confirmed ? "[clip-path:circle(0%)]" : "[clip-path:circle(75%)]")}
      >
        <path d={qr.path} />
      </svg>
      <svg viewBox="0 0 48 48" aria-hidden="true" className="absolute inset-0 m-auto size-20" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M11 25.500 20.500 35 38 14.500"
          pathLength={1}
          strokeDasharray="1 1.5"
          strokeDashoffset={confirmed ? 0 : 1.2}
          className={cn("transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none", confirmed && "delay-250")}
        />
      </svg>
    </div>
  );
}
