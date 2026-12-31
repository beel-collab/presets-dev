"use client";

import { useRef, useState } from "react";
import { BottomSheet, BottomSheetBody, BottomSheetHeader, type SheetHeight } from "@/components/presets/bottom-sheet";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";
import { hotels } from "@/registry/examples/card-stack/hotels";

/** The same photo, cut for the space above the sheet. */
const large = (photo: string) => photo.replace("&w=768&h=640", "&w=768&h=768");

export default function BottomSheetBasic() {
  const [height, setHeight] = useState<SheetHeight>(0.5);
  const [chosen, setChosen] = useState("coast");
  // Only photos that people have looked at are loaded.
  const [seen, setSeen] = useState(["coast"]);
  const body = useRef<HTMLDivElement>(null);
  const hotel = hotels.find(({ id }) => id === chosen)!;

  return (
    <div className="relative h-[36rem] w-full max-w-sm overflow-hidden rounded-3xl bg-muted shadow-(--shadow-box)">
      {hotels.filter(({ id }) => seen.includes(id)).map(({ id, photo, alt }) => (
        <img
          key={id}
          src={large(photo)}
          alt={id === chosen ? alt : ""}
          // Low, the sheet leaves the whole screen to the photo.
          className={cn("absolute inset-x-0 top-0 w-full object-cover transition-[height,opacity] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none", height === "header" ? "h-full" : "h-[56%]", id !== chosen && "opacity-0")}
        />
      ))}

      <BottomSheet aria-label="Hotels" height={height} onHeightChange={setHeight}>
        <BottomSheetHeader>
          <div className="flex items-center justify-between gap-4">
            <div aria-live="polite" className="min-w-0">
              <h3 className="truncate text-lg leading-6 font-semibold">{hotel.name}</h3>
              <p className="mt-0.5 truncate text-sm text-muted-foreground">
                <span className="font-medium text-foreground tabular-nums">€{hotel.price}</span> a night
              </p>
            </div>
            <Button>Book</Button>
          </div>
        </BottomSheetHeader>
        <BottomSheetBody ref={body} className="px-2">
          <p className="px-3 pb-4 text-sm text-muted-foreground">
            {hotel.place}. {hotel.about}.
          </p>
          <h4 className="border-t px-3 pt-4 pb-1 text-sm font-semibold">Also free from October 4 to 9</h4>
          <ul>
            {hotels.map(({ id, name, place, price, photo }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={chosen === id}
                  onClick={() => {
                    setChosen(id);
                    if (!seen.includes(id)) setSeen([...seen, id]);
                    body.current?.scrollTo?.({ top: 0, behavior: "smooth" });
                  }}
                  className="flex w-full cursor-pointer items-center gap-3.5 rounded-lg p-3 text-start text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-accent"
                >
                  <img src={photo.replace("&w=768&h=640", "&w=160&h=160")} alt="" width={56} height={56} className="size-14 shrink-0 rounded-md bg-muted object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{name}</span>
                    <span className="block truncate text-muted-foreground">{place}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">€{price}</span>
                </button>
              </li>
            ))}
          </ul>
        </BottomSheetBody>
      </BottomSheet>
    </div>
  );
}
