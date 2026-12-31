"use client";

import { useState } from "react";
import { PhotoWall } from "@/components/presets/photo-wall";
import { pictures } from "./pictures";

const page = 7;

export default function PhotoWallBasic() {
  const [photos, setPhotos] = useState(pictures.slice(0, page));

  async function loadMore() {
    // Stands in for your server.
    await new Promise((resolve) => setTimeout(resolve, 900));
    setPhotos((all) => pictures.slice(0, all.length + page));
  }

  return (
    <section className="w-full">
      <header className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6">
        <h3 className="text-xl font-semibold tracking-tight">Pictures for the blog</h3>
        <p className="text-sm text-muted-foreground tabular-nums">{pictures.length} pictures</p>
      </header>
      {/* The box scrolls only to keep this page short. A wall can also be a whole page. */}
      <div className="-m-1 max-h-128 overflow-y-auto rounded-t-xl p-1 [mask-image:linear-gradient(to_top,transparent,black_4rem)] pb-10 [scrollbar-width:thin]">
        <PhotoWall label="Pictures for the blog" photos={photos} hasMore={photos.length < pictures.length} onLoadMore={loadMore} />
      </div>
    </section>
  );
}
