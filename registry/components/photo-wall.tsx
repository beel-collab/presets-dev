"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { type Photo, PhotoViewer, PhotoViewerTrigger } from "@/components/presets/photo-viewer";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface WallPhoto extends Photo {
  /** The size of the file in pixels. The rows need it before the picture is there. */
  width: number;
  height: number;
}

export interface PhotoWallProps extends Omit<ComponentProps<"div">, "children"> {
  photos: WallPhoto[];
  /** What the pictures are, such as "Pictures of the workshop". */
  label: string;
  /** The lowest height of a row in pixels. Rows grow a little to fill the width. */
  rowHeight?: number;
  /** Whether there are more pictures to load. */
  hasMore?: boolean;
  /** Called when people come near the end. Return a promise, and add the new pictures to photos. */
  onLoadMore?: () => unknown;
  /** What shows when there is no picture. */
  empty?: ReactNode;
}

// Shapes for the places of pictures that are not there yet.
const waiting = [1.5, 0.8, 1.33, 1, 1.78, 0.67, 1.5, 1.25];

/** From here on a picture is cut a little, so one panorama does not leave a tall hole beside it. */
const shapeOf = ({ width, height }: WallPhoto) => Math.min(Math.max(width / height || 1, 0.5), 2);

/** Pictures of any shape in even rows. A press shows one large. */
export function PhotoWall({ photos, label, rowHeight = 200, hasMore = false, onLoadMore, empty = "No pictures yet.", className, style, ...props }: PhotoWallProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");
  const end = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setStatus("loading");
    try {
      await onLoadMore?.();
      setStatus("idle");
    } catch {
      setStatus("failed");
    } finally {
      busy.current = false;
    }
  }, [onLoadMore]);

  const canLoad = hasMore && status === "idle";
  useEffect(() => {
    if (!canLoad || !end.current) return;
    // Starts one screen early, so people rarely see it work. A new observer also looks at once, for a wall that is still short.
    // scrollMargin does the same for a wall inside a box that scrolls. Browsers without it start at the very end there.
    const early = { rootMargin: "0px 0px 800px", scrollMargin: "0px 0px 400px" };
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && load(), early);
    observer.observe(end.current);
    return () => observer.disconnect();
  }, [canLoad, load, photos.length]);

  const isEmpty = photos.length === 0 && !hasMore;
  // The width of each place follows its shape, both at first and when the row is stretched. So all heights in a row are the same.
  const place = (shape: number) => ({ flex: `${shape} 1 calc(${shape} * var(--row))`, aspectRatio: shape }) as CSSProperties;

  return (
    <div data-slot="photo-wall" className={cn("@container w-full text-sm", className)} style={style} {...props}>
      {isEmpty ? (
        <div className="grid min-h-40 place-items-center rounded-xl border border-dashed p-5 text-center text-muted-foreground">{empty}</div>
      ) : (
        <PhotoViewer photos={photos} label={label}>
          {/* On a narrow page the rows are lower, so at least two upright pictures stand side by side. */}
          <ul aria-label={label} className="flex flex-wrap gap-1.5 @lg:gap-2" style={{ "--row": `min(${rowHeight}px, 30cqw)` } as CSSProperties}>
            {photos.map((photo, index) => (
              <li key={`${index} ${photo.src}`} className="min-w-0" style={place(shapeOf(photo))}>
                <Tile photo={photo} index={index} />
              </li>
            ))}
            {hasMore && status !== "failed" && waiting.map((shape, index) => (
              <li key={index} aria-hidden="true" className="min-w-0" style={place(shape)}>
                <Skeleton className="h-full rounded-lg @lg:rounded-xl" />
              </li>
            ))}
            {/* Takes the free space of the last row, so its pictures are not blown up. */}
            <li aria-hidden="true" className="h-0" style={{ flex: "1000 1 0" }} />
          </ul>
        </PhotoViewer>
      )}
      <div ref={end} />
      {status === "failed" && (
        <div role="alert" className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <p>More pictures did not load.</p>
          <Button variant="secondary" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      )}
      <p role="status" className="sr-only">
        {status === "loading" ? "Loading more pictures" : isEmpty ? "" : `${photos.length} pictures`}
      </p>
    </div>
  );
}

function Tile({ photo, index }: { photo: WallPhoto; index: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <PhotoViewerTrigger index={index} aria-label={failed ? photo.alt : undefined} className="size-full @lg:rounded-xl">
      {failed ? (
        <span className="grid size-full place-items-center overflow-hidden p-3 text-center text-xs text-muted-foreground">Did not load</span>
      ) : (
        <img
          src={photo.preview ?? photo.src}
          alt={photo.alt}
          loading="lazy"
          draggable={false}
          // Only pictures that are still on their way fade in.
          ref={(image) => {
            if (image && !image.complete) image.dataset.waiting = "";
            if (image?.complete && image.src && !image.naturalWidth) setFailed(true);
          }}
          onLoad={({ currentTarget }) => delete currentTarget.dataset.waiting}
          onError={() => setFailed(true)}
          className="size-full object-cover transition-opacity duration-300 data-waiting:opacity-0 motion-reduce:transition-none"
        />
      )}
    </PhotoViewerTrigger>
  );
}
