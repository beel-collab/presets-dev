"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { SkeletonPiece, SkeletonReveal } from "@/components/presets/skeleton-reveal";
import { photos } from "@/registry/examples/cover-flow/photos";

const lake = { name: "Lake, for docs", about: "A calm template with a search, a changelog and a dark mode. Ready in about ten minutes.", price: "$49, once" };

export default function SkeletonRevealBasic() {
  const [template, setTemplate] = useState<typeof lake>();
  // Stands in for your server.
  useEffect(() => {
    if (template) return;
    const timer = setTimeout(() => setTemplate(lake), 1600);
    return () => clearTimeout(timer);
  }, [template]);

  return (
    <div className="grid w-full max-w-sm justify-items-center gap-5">
      <SkeletonReveal loading={!template} label="Loading the template" className="overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
        <SkeletonPiece shape="aspect-video h-auto rounded-none">
          <img src={photos.lake(768, 432)} alt="A turquoise lake between dark trees and steep mountains" className="aspect-video w-full bg-secondary object-cover" />
        </SkeletonPiece>
        <div className="p-4">
          <SkeletonPiece lines={1} shape="w-40" className="text-lg font-semibold">
            <h3>{template?.name}</h3>
          </SkeletonPiece>
          <SkeletonPiece lines={2} className="mt-1 text-sm text-muted-foreground">
            <p className="text-balance">{template?.about}</p>
          </SkeletonPiece>
          <div className="mt-5 flex items-center justify-between gap-4">
            <SkeletonPiece lines={1} shape="w-24" className="font-medium">
              {template?.price}
            </SkeletonPiece>
            <SkeletonPiece shape="h-9 w-26">
              <Button>See it live</Button>
            </SkeletonPiece>
          </div>
        </div>
      </SkeletonReveal>
      <Button variant="ghost" size="sm" disabled={!template} focusableWhenDisabled onClick={() => setTemplate(undefined)}>
        Load again
      </Button>
    </div>
  );
}
