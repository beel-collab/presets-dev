"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { SignaturePad, signatureToPng } from "@/components/presets/signature-pad";

function download(file: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  link.click();
  // The download needs the address for a moment.
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

export default function SignaturePadDownload() {
  const [svg, setSvg] = useState<string | null>(null);

  return (
    <div className="w-full max-w-md">
      <SignaturePad onValueChange={setSvg} />
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" size="sm" disabled={!svg} onClick={() => svg && download(new Blob([svg], { type: "image/svg+xml" }), "signature.svg")}>
          Download SVG
        </Button>
        <Button variant="secondary" size="sm" disabled={!svg} onClick={async () => svg && download(await signatureToPng(svg), "signature.png")}>
          Download PNG
        </Button>
      </div>
    </div>
  );
}
