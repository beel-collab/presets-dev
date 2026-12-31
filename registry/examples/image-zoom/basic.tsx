"use client";

import { useState } from "react";
import { ImageZoom, type ZoomPoint } from "@/components/presets/image-zoom";
import { cn } from "@/lib/utils";
import { lamp } from "./photos";

const details: { name: string; text: string; at: ZoomPoint }[] = [
  { name: "The cable", text: "Covered in black fabric, and long enough for every desk.", at: { x: 0.89, y: 0.44 } },
  { name: "The screw", text: "Turn it by hand when the arm gets loose. No tools needed.", at: { x: 0.55, y: 0.86 } },
  { name: "The arm", text: "Painted steel. It stays where you put it.", at: { x: 0.77, y: 0.54 } },
];

export default function ImageZoomBasic() {
  const [chosen, setChosen] = useState(details[0]);
  const [point, setPoint] = useState<ZoomPoint | null>(chosen.at);

  return (
    <article className="@container w-full max-w-4xl">
      <div className="grid gap-5 @2xl:grid-cols-[minmax(0,1fr)_17rem] @2xl:gap-7">
        <ImageZoom
          src={lamp(1200, 900)}
          zoomSrc={lamp(2400, 1800)}
          alt="A black desk lamp with a white shade and two brass springs"
          point={point}
          defaultPoint={chosen.at}
          onPointChange={setPoint}
          className="aspect-4/3"
        />
        <div className="text-sm">
          <h3 className="text-xl font-semibold tracking-tight">Desk lamp, black</h3>
          <p className="mt-1 text-muted-foreground">Steel, reaches 80 cm, with a warm LED</p>
          <p className="mt-3 text-lg font-semibold tabular-nums">€129</p>
          <h4 className="mt-6 mb-1 font-medium">Look at the details</h4>
          <ul className="-mx-3 grid gap-0.5">
            {details.map((detail) => (
              <li key={detail.name}>
                <button
                  type="button"
                  aria-pressed={detail === chosen}
                  onClick={() => {
                    setChosen(detail);
                    setPoint(detail.at);
                  }}
                  className={cn("w-full cursor-pointer rounded-lg px-3 py-2 text-start outline-ring transition-colors hover:bg-accent focus-visible:outline-2", detail === chosen && "bg-secondary hover:bg-secondary")}
                >
                  <span className="block font-medium">{detail.name}</span>
                  <span className="block text-pretty text-muted-foreground">{detail.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
