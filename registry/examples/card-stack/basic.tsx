"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { CardStack } from "@/components/presets/card-stack";
import { hotels } from "./hotels";

export default function CardStackBasic() {
  // A new key starts the pile again.
  const [round, setRound] = useState(0);
  return (
    <CardStack
      key={round}
      label="Hotels for the team week in October"
      items={hotels}
      getKey={({ id }) => id}
      getName={({ name }) => name}
      end={(kept) => (
        <div className="grid w-full gap-4">
          <h3 className="text-lg font-semibold tracking-tight">{kept.length ? `You kept ${kept.length} of ${hotels.length}` : "You kept none"}</h3>
          {kept.length > 0 && (
            <ul className="grid gap-2 text-start">
              {kept.map(({ id, name, photo, price }) => (
                <li key={id} className="flex items-center gap-3">
                  <img src={photo} alt="" className="size-10 rounded-md object-cover" />
                  <span className="min-w-0 flex-1 truncate font-medium">{name}</span>
                  <span className="text-muted-foreground tabular-nums">€{price}</span>
                </li>
              ))}
            </ul>
          )}
          <Button variant="outline" className="justify-self-center" onClick={() => setRound(round + 1)}>
            Start again
          </Button>
        </div>
      )}
    >
      {({ name, place, price, about, photo, alt }) => (
        <article>
          <img src={photo} alt={alt} draggable={false} className="aspect-6/5 w-full bg-muted object-cover" />
          <div className="p-5 pt-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="truncate text-lg font-semibold tracking-tight">{name}</h3>
              <p className="shrink-0 text-muted-foreground">
                <span className="text-base font-semibold text-foreground tabular-nums">€{price}</span> a night
              </p>
            </div>
            <p className="truncate text-muted-foreground">{place}</p>
            <p className="mt-2 truncate">{about}</p>
          </div>
        </article>
      )}
    </CardStack>
  );
}
