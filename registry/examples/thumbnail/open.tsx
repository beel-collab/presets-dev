"use client";

import { useState } from "react";
import { Thumbnail } from "@/components/presets/thumbnail";
import { photos } from "./photos";

const pictures = [
  { name: "cover.jpg", src: photos.aurora, alt: "Green northern lights over snowy mountains and still water" },
  { name: "header.jpg", src: photos.lake, alt: "A turquoise lake between dark trees and steep mountains" },
  // This picture is empty, so the kind of file shows.
  { name: "sign-up.png", src: "data:image/png,", alt: "The sign-up page" },
];

export default function ThumbnailOpen() {
  const [open, setOpen] = useState("");

  return (
    <div className="grid justify-items-center gap-4 text-sm">
      <div className="flex gap-3">
        {pictures.map((picture) => (
          <Thumbnail key={picture.name} {...picture} size="lg" onOpen={() => setOpen(picture.name)} />
        ))}
      </div>
      <p role="status" className="text-muted-foreground">
        {open ? `You opened ${open}` : "Press a picture"}
      </p>
    </div>
  );
}
