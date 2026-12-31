"use client";

import { useRef, useState } from "react";
import { PhotoWall } from "@/components/presets/photo-wall";
import { pictures } from "./pictures";

export default function PhotoWallFailed() {
  const [photos, setPhotos] = useState(pictures.slice(1, 6));
  const tries = useRef(0);

  return (
    <PhotoWall
      className="max-w-xl"
      label="Backgrounds for video calls"
      rowHeight={130}
      photos={photos}
      hasMore={photos.length < 9}
      onLoadMore={async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        // The first try fails, to show what people see then.
        if (tries.current++ === 0) throw new Error("No connection");
        setPhotos(pictures.slice(1, 10));
      }}
    />
  );
}
