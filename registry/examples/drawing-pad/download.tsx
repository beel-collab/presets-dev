"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { type DrawingLine, DrawingPad, drawingToSvg } from "@/components/presets/drawing-pad";
import { sketch } from "./sample";

export default function DrawingPadDownload() {
  const [lines, setLines] = useState<DrawingLine[]>(sketch);

  function download() {
    const address = URL.createObjectURL(new Blob([drawingToSvg(lines)], { type: "image/svg+xml" }));
    Object.assign(document.createElement("a"), { href: address, download: "sketch.svg" }).click();
    URL.revokeObjectURL(address);
  }

  return (
    <div className="w-full max-w-md">
      <DrawingPad value={lines} onValueChange={setLines} />
      <Button className="mt-3" disabled={lines.length === 0} onClick={download}>
        Download as SVG
      </Button>
    </div>
  );
}
