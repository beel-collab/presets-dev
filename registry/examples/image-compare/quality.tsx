"use client";

import { useState } from "react";
import { ImageCompare } from "@/components/presets/image-compare";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { article } from "./photos";

const src = article(1152, 768);
const alt = "Trees full of orange leaves";

export default function ImageCompareQuality() {
  const [shown, setShown] = useState(50);
  return (
    <div className="grid w-full max-w-xl gap-3 text-sm">
      <ImageCompare
        value={shown}
        onValueChange={setShown}
        label="The picture as original and as small file"
        beforeLabel="Original"
        afterLabel="Small file"
        before={<img src={src.replace("q=75", "q=90")} alt={alt} />}
        after={<img src={src.replace("q=75", "q=1")} alt={`${alt}, with less detail in the leaves`} />}
        className="aspect-3/2"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">Look at the leaves and the branches.</p>
        <SegmentedControl
          aria-label="Picture"
          value={shown > 99 ? "original" : shown < 1 ? "small" : "both"}
          onValueChange={(view) => setShown(view === "original" ? 100 : view === "small" ? 0 : 50)}
          options={[
            { value: "original", label: "Original" },
            { value: "both", label: "Both" },
            { value: "small", label: "Small file" },
          ]}
        />
      </div>
    </div>
  );
}
