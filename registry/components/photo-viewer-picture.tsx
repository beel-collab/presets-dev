"use client";

import { type ReactNode, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Spinner } from "@/components/presets/spinner";
import { cn } from "@/lib/utils";

export interface Photo {
  src: string;
  /** What is in the picture, for people who cannot see it. */
  alt: string;
  caption?: ReactNode;
  /** The size of the file in pixels. With it, nothing jumps when a slow picture arrives. */
  width?: number;
  height?: number;
  /** A small version. It fills the place until the large one is there. */
  preview?: string;
}

export function Picture({ photo, findSmall }: { photo: Photo; findSmall: () => HTMLElement | undefined }) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);
  const box = useRef<HTMLDivElement>(null);

  // The picture that is already on the page fills the place until the large one is there.
  const borrow = useEffectEvent(() => {
    const element = box.current!;
    const found = findSmall();
    const small = found instanceof HTMLImageElement && found.naturalWidth ? found : undefined;
    const preview = photo.preview ?? small?.currentSrc;
    if (small && !photo.width) element.style.setProperty("--shape", `${small.naturalWidth / small.naturalHeight}`);
    if (!preview) return;
    element.style.backgroundImage = `url("${preview.replaceAll('"', "%22")}")`;
    element.setAttribute("data-preview", "");
  });
  useLayoutEffect(() => borrow(), []);

  return (
    <div
      ref={box}
      data-photo=""
      data-ready={status === "ready" || undefined}
      data-failed={status === "failed" || undefined}
      className={cn("group/photo relative grid aspect-(--shape) place-items-center overflow-hidden rounded-lg bg-cover bg-center", status !== "ready" && "bg-muted")}
      style={{
        ...{ "--shape": photo.width && photo.height ? photo.width / photo.height : 4 / 3 },
        // As large as its place allows, but a small file is not blown up.
        width: `min(100cqw, 100cqh * var(--shape), max(30rem, var(--natural, ${photo.width ? `${photo.width}px` : "200rem"})))`,
      }}
    >
      {status === "failed" ? (
        <div className="flex flex-col items-center gap-3 p-5 text-center text-sm">
          <svg viewBox="0 0 24 24" className="size-8 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 4h9a3 3 0 0 1 3 3v9M20 20H7a3 3 0 0 1-3-3V6M4 15l4-4 5 5M3 3l18 18" />
          </svg>
          <p role="alert">
            This picture did not load.<span className="sr-only"> It shows: {photo.alt}</span>
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setStatus("loading");
              setAttempt(attempt + 1);
              // The button goes away, so the keys go on working from the window.
              box.current?.closest<HTMLElement>("[role=dialog]")?.focus();
            }}
          >
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* A plain img, so it works with every framework and every address. */}
          <img
            key={attempt}
            src={photo.src}
            alt={photo.alt}
            draggable={false}
            onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
              const element = box.current!;
              if (naturalWidth && naturalHeight) {
                element.style.setProperty("--shape", `${naturalWidth / naturalHeight}`);
                element.style.setProperty("--natural", `${naturalWidth}px`);
              }
              element.style.backgroundImage = "";
              setStatus("ready");
            }}
            onError={() => {
              box.current!.style.backgroundImage = "";
              setStatus("failed");
            }}
            className={cn("absolute inset-0 size-full transition-opacity duration-200 group-data-preview/photo:transition-none motion-reduce:transition-none", status === "loading" && "opacity-0")}
          />
          {status === "loading" && <Spinner delay={500} className="relative size-6" labels={{ working: "Loading the picture" }} />}
        </>
      )}
    </div>
  );
}
