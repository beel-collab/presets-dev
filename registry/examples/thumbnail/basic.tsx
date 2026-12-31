"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Thumbnail, type ThumbnailProps } from "@/components/presets/thumbnail";
import { photos } from "./photos";

const files: ThumbnailProps[] = [
  { name: "cover.jpg", src: photos.aurora, alt: "Green northern lights over snowy mountains and still water" },
  { name: "launch-video.mp4", src: photos.lake, alt: "A turquoise lake between dark trees and steep mountains", duration: "0:42" },
  { name: "launch-plan.pdf" },
  { name: "budget.xlsx" },
  { name: "header.jpg", src: photos.forest, alt: "Sunlight that falls through mist between tall trees", progress: 0.64 },
];

export default function ThumbnailBasic() {
  const [removed, setRemoved] = useState<string[]>([]);

  return (
    <Card className="w-full max-w-xl gap-4 p-4">
      <p>The launch page is ready to look at. The plan and the budget are in here too.</p>
      <div className="flex min-h-20 flex-wrap gap-3">
        {files
          .filter(({ name }) => !removed.includes(name))
          .map((file) => (
            <Thumbnail key={file.name} {...file} size="lg" onRemove={() => setRemoved([...removed, file.name])} />
          ))}
      </div>
      <div className="flex justify-end">
        <Button>Send</Button>
      </div>
    </Card>
  );
}
