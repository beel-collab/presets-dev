"use client";

import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { useFileDrop } from "@/components/presets/file-drop";
import { Photo } from "@/components/presets/products-list";
import { Spinner } from "@/components/presets/spinner";
import { toast } from "@/components/presets/toast";

const largest = 10_000_000;

export interface ProductsPicturesProps {
  name: string;
  photos: string[];
  /** Gets the newest photos, since an upload can end much later. */
  onChange: (change: (photos: string[]) => string[]) => void;
  upload: (file: File) => Promise<string>;
}

/** The photos of a product. The first one is the cover. New ones can be chosen, dropped or pasted. */
export function ProductsPictures({ name, photos, onChange, upload }: ProductsPicturesProps) {
  const [picked, setPicked] = useState(photos[0]);
  /** Photos that are on their way. They show at once, from this computer. */
  const [waiting, setWaiting] = useState<string[]>([]);
  const area = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const goTo = useRef<string>(undefined);
  const drag = useFileDrop(area, { wholePage: true, disabled: false, onFiles: add });
  const shown = photos.includes(picked) ? picked : photos[0];
  const at = photos.indexOf(shown);

  useEffect(() => {
    if (!goTo.current) return;
    area.current?.querySelector<HTMLElement>(goTo.current)?.focus();
    goTo.current = undefined;
  });

  async function add(files: File[]) {
    // With little room, this can be hidden behind the list.
    if (!area.current?.offsetParent) return;
    const good = files.filter(({ type, size }) => type.startsWith("image/") && size <= largest);
    if (good.length < files.length) toast("Only pictures up to 10 MB work here", { type: "error" });
    await Promise.all(
      good.map(async (file) => {
        const preview = URL.createObjectURL(file);
        setWaiting((all) => [...all, preview]);
        try {
          const address = await upload(file);
          onChange((all) => [...all, address]);
          setPicked(address);
        } catch {
          toast(`“${file.name}” did not upload`, { type: "error", action: { label: "Try again", onClick: () => void add([file]) } });
        }
        setWaiting((all) => all.filter((one) => one !== preview));
        URL.revokeObjectURL(preview);
      }),
    );
  }

  function remove() {
    const next = photos[at + 1] ?? photos[at - 1];
    // The button can go away with the last photo.
    goTo.current = next ? `[data-photo="${photos.indexOf(next) > at ? at : photos.indexOf(next)}"]` : "[data-add]";
    setPicked(next ?? "");
    onChange((all) => all.filter((one) => one !== shown));
    toast("Photo removed", { action: { label: "Undo", onClick: () => onChange((all) => (all.includes(shown) ? all : all.toSpliced(at, 0, shown))) } });
  }

  function cover() {
    // The button goes away, since this photo is the cover now.
    goTo.current = '[data-photo="0"]';
    onChange((all) => [shown, ...all.filter((one) => one !== shown)]);
  }

  return (
    <div ref={area} className="relative flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl">
        <Photo src={shown} alt={shown ? `${name}, photo ${at + 1}` : ""} className="aspect-3/2 w-full" />
        {at === 0 && photos.length > 1 && <Badge className="absolute start-3 bottom-3 bg-background text-foreground">Cover</Badge>}
      </div>
      {photos.length + waiting.length > 1 && (
        <div className="flex flex-wrap gap-2.5">
          {photos.map((photo, index) => (
            <button
              key={photo}
              type="button"
              data-photo={index}
              aria-label={`Photo ${index + 1}${index === 0 ? ", cover" : ""}`}
              aria-pressed={photo === shown}
              onClick={() => setPicked(photo)}
              className="size-12 cursor-pointer overflow-hidden rounded-md outline-ring focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-offset-2 aria-pressed:ring-offset-background"
            >
              <Photo src={photo} className="size-full" />
            </button>
          ))}
          {waiting.map((preview) => (
            <span key={preview} className="relative size-12 overflow-hidden rounded-md">
              <Photo src={preview} className="size-full opacity-40" />
              <span className="absolute inset-0 grid place-items-center">
                <Spinner />
              </span>
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button data-add variant="secondary" size="sm" onClick={() => input.current?.click()}>
          Add photos
        </Button>
        {at > 0 && (
          <Button variant="secondary" size="sm" onClick={cover}>
            Use as cover
          </Button>
        )}
        {photos.length > 0 && (
          <Button variant="secondary" size="sm" onClick={remove}>
            Remove photo
          </Button>
        )}
        <input
          ref={input}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => {
            void add([...(event.target.files ?? [])]);
            // The same file can be chosen again.
            event.target.value = "";
          }}
        />
      </div>
      {drag && (
        <div aria-hidden="true" className="absolute -inset-2 z-20 grid place-items-center rounded-xl border-2 border-dashed border-primary bg-background/85 text-sm font-medium">
          Drop to add {drag.count > 1 ? `${drag.count} photos` : "the photo"}
        </div>
      )}
    </div>
  );
}
