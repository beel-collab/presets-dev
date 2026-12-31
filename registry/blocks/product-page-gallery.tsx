"use client";

import { useRef, useState } from "react";
import { type Photo, PhotoViewer, PhotoViewerTrigger } from "@/components/presets/photo-viewer";
import { cn } from "@/lib/utils";

export interface GalleryProps {
  name: string;
  photos: Photo[];
}

/** All pictures at once when there is room. On a phone, a row to swipe through. Give it a key, so another color starts at the first picture. */
export function Gallery({ name, photos }: GalleryProps) {
  const row = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  // The first picture is large when the others fill whole rows below it.
  const inThree = photos.length > 1 && photos.length % 3 === 1;
  const isFirstLarge = inThree || photos.length % 2 === 1;

  /** The row follows the large pictures, so closing them goes back to the right place. */
  function follow(next: number) {
    setIndex(next);
    const slide = row.current?.children[next] as HTMLElement | undefined;
    if (slide) row.current?.scrollTo({ left: slide.offsetLeft - 16 });
  }

  return (
    <PhotoViewer photos={photos} label={`Pictures of the ${name}`} index={index} onIndexChange={follow}>
      <ul
        ref={row}
        aria-label="Pictures"
        className={cn(
          "relative -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] @3xl:mx-0 @3xl:grid @3xl:content-start @3xl:gap-3 @3xl:overflow-visible @3xl:px-0",
          photos.length > 1 && (inThree ? "@3xl:grid-cols-3" : "@3xl:grid-cols-2"),
        )}
      >
        {photos.map((photo, position) => (
          <li key={photo.src} className={cn("shrink-0 snap-start transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0", photos.length > 1 ? "w-[84%] @3xl:w-auto" : "w-full", isFirstLarge && position === 0 && "@3xl:col-span-full")}>
            <PhotoViewerTrigger index={position} className="aspect-4/5 w-full rounded-xl focus-visible:-outline-offset-4" />
          </li>
        ))}
      </ul>
    </PhotoViewer>
  );
}
