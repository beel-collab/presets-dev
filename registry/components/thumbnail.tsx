"use client";

import { type ComponentProps, useState } from "react";
import { cn } from "@/lib/utils";

const sizes = {
  sm: { box: "size-10 rounded-sm", text: "text-[0.6875rem]", mark: "size-5" },
  default: { box: "size-14 rounded-lg", text: "text-xs", mark: "size-6" },
  lg: { box: "size-20 rounded-xl", text: "text-xs", mark: "size-6" },
  xl: { box: "size-28 rounded-xl", text: "text-sm", mark: "size-10" },
};

const kinds = {
  "bg-red-soft text-red-ink": "pdf",
  "bg-blue-soft text-blue-ink": "doc docx txt md",
  "bg-green-soft text-green-ink": "xls xlsx csv",
  "bg-orange-soft text-orange-ink": "ppt pptx",
  "bg-yellow-soft text-yellow-ink": "zip",
  "bg-purple-soft text-purple-ink": "jpg jpeg png gif webp svg heic",
  "bg-pink-soft text-pink-ink": "mp4 mov webm",
};
/** The color of each kind of file. Any other kind is gray. */
const tints: Record<string, string> = Object.fromEntries(Object.entries(kinds).flatMap(([tint, endings]) => endings.split(" ").map((ending) => [ending, tint])));

export interface ThumbnailProps extends Omit<ComponentProps<"span">, "children" | "onClick"> {
  /** The name of the file, with its ending, such as "plan.pdf". */
  name: string;
  /** The address of a small picture. Without it, or when it does not load, the kind of file shows. */
  src?: string;
  /** What the picture shows. Uses the name when left out. Use "" when the name stands next to it. */
  alt?: string;
  size?: keyof typeof sizes;
  /** From 0 to 1, while the file is sent. */
  progress?: number;
  /** The length of a video, such as "0:42". Adds a play mark. */
  duration?: string;
  /** Opens it. The picture becomes a button. */
  onOpen?: () => void;
  /** Adds an X in the corner. */
  onRemove?: () => void;
}

/** A small picture of a file or photo. */
export function Thumbnail({ name, src, alt = name, size = "default", progress, duration, onOpen, onRemove, className, ...props }: ThumbnailProps) {
  const [loaded, setLoaded] = useState<{ src?: string; ok: boolean }>({ ok: false });
  const isKnown = loaded.src === src;
  const showPicture = src && !(isKnown && !loaded.ok);
  const ending = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
  const isSending = progress !== undefined && progress < 1;
  const isBig = size === "lg" || size === "xl";
  const { box, text, mark } = sizes[size];
  const Box = onOpen ? "button" : "span";

  return (
    <span data-slot="thumbnail" className={cn("relative inline-flex shrink-0 select-none", box, className)} {...props}>
      <Box
        {...(onOpen && { type: "button" as const, onClick: onOpen })}
        className={cn(
          "relative grid size-full place-items-center overflow-hidden rounded-[inherit]",
          tints[ending] ?? "bg-secondary text-muted-foreground",
          src && !isKnown && "animate-pulse motion-reduce:animate-none",
          onOpen && "group/open cursor-pointer outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        )}
      >
        {showPicture ? (
          <img
            key={src}
            // It may have loaded, or failed, before React was there to listen.
            ref={(picture) => {
              if (picture?.complete && !isKnown) setLoaded({ src, ok: picture.naturalWidth > 0 });
            }}
            src={src}
            alt={alt}
            draggable={false}
            onLoad={() => setLoaded({ src, ok: true })}
            onError={() => setLoaded({ src, ok: false })}
            className="size-full object-cover transition-[scale] duration-300 ease-out group-hover/open:scale-105 motion-reduce:transition-none"
          />
        ) : (
          <>
            <span aria-hidden="true" className={cn("flex max-w-full flex-col items-center gap-1 px-1 font-semibold uppercase", text)}>
              {isBig && (
                <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3.5h7.5L18 8v12.5H6zM13.5 3.5V8H18M9 12.5h6M9 16h4" />
                </svg>
              )}
              <span className="max-w-full truncate">{ending.slice(0, 4) || "File"}</span>
            </span>
            {alt && <span className="sr-only">{alt}</span>}
          </>
        )}
        {/* Keeps light photos apart from a light page. */}
        {size !== "sm" && <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] border border-foreground/10" />}
        {duration && !isSending && (
          <>
            <span aria-hidden="true" className={cn("absolute inset-0 m-auto grid place-items-center rounded-full bg-background/90 text-foreground shadow-sm", mark)}>
              <svg viewBox="0 0 24 24" className="size-1/2" fill="currentColor">
                <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.7l-12-7.5A1 1 0 0 0 7 4.5Z" />
              </svg>
            </span>
            <span className={cn(isBig ? "absolute inset-x-0 bottom-1.5 mx-auto w-fit rounded-sm bg-background/90 px-1 text-[0.6875rem] leading-4 font-medium text-foreground tabular-nums" : "sr-only")}>
              <span className="sr-only">, video, </span>
              {duration}
            </span>
          </>
        )}
        {isSending && (
          <span role="progressbar" aria-label={`Sending ${name}`} aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} className="absolute inset-0 grid place-items-center bg-background/70 text-foreground">
            <svg viewBox="0 0 24 24" className={cn("-rotate-90", mark)} fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
              <circle cx="12" cy="12" r="10" className="opacity-20" />
              <circle cx="12" cy="12" r="10" pathLength="100" strokeDasharray="100" strokeDashoffset={100 - progress * 100} strokeLinecap="round" className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none" />
            </svg>
          </span>
        )}
      </Box>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={onRemove}
          className="absolute -end-2 -top-2 grid size-6 cursor-pointer place-items-center rounded-full border bg-popover text-muted-foreground shadow-sm outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-3"
        >
          <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  );
}
