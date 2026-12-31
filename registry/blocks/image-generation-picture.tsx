import type { Slot } from "@/components/presets/image-generation-rounds";
import { cn } from "@/lib/utils";

/** One picture, from soft color to the first rough shapes to the finished one. */
export function SlotPicture({ slot, small = false, className }: { slot: Slot; small?: boolean; className?: string }) {
  const { state, progress, preview, picture } = slot;
  const blur = (small ? 10 : 36) * (1 - progress * 0.8);
  return (
    <span className={cn("relative block overflow-hidden bg-muted", className)}>
      {state !== "done" && (
        <span
          aria-hidden="true"
          className={cn("absolute inset-0 bg-linear-135 from-blue-soft via-pink-soft to-yellow-soft transition-opacity duration-300 motion-reduce:transition-none", state !== "working" && "opacity-0")}
        />
      )}
      {preview && state !== "failed" && state !== "stopped" && (
        // Larger than its box, so the soft edges of the blur stay outside.
        <img
          src={preview}
          alt=""
          style={{ filter: `blur(${blur}px)` }}
          className="absolute inset-0 size-full scale-110 object-cover transition-[filter,opacity] duration-500 motion-reduce:transition-none starting:opacity-0"
        />
      )}
      {picture && (
        <img
          src={small ? (picture.small ?? picture.url) : picture.url}
          alt={small ? "" : picture.alt}
          // Only a picture that was just made fades in. It lies over its rough version until it is loaded.
          className={cn("absolute inset-0 size-full object-cover", preview && "transition-[opacity,filter] duration-500 motion-reduce:transition-none starting:opacity-0 starting:blur-md")}
        />
      )}
    </span>
  );
}
