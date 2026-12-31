"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Countdown } from "@/components/presets/countdown";
import { photos } from "@/registry/examples/cover-flow/photos";

/** The next Thursday at 10 in the morning, so the example never runs out. Yours is a fixed moment, such as "2027-01-07T10:00:00+01:00". */
function nextThursday() {
  const day = new Date();
  day.setDate(day.getDate() + ((11 - day.getDay()) % 7 || 7));
  return day.setHours(10, 0, 0, 0);
}
const starts = nextThursday();
const never = () => () => {};

export default function CountdownBasic() {
  const to = useSyncExternalStore(
    never,
    () => starts,
    () => undefined,
  );

  return (
    <Card className="@container w-full max-w-3xl gap-0 overflow-hidden p-0">
      <div className="grid @lg:grid-cols-[2fr_3fr]">
      <img src={photos.aurora(720, 720)} alt="Green northern lights over snowy mountains and still water" className="h-44 w-full object-cover @lg:h-full" />
      <div className="grid gap-6 p-5 @lg:p-6">
        <div>
          <h3 className="text-xl font-semibold tracking-tight">Launch day: agents for every team</h3>
          <p className="mt-1 min-h-5 text-sm text-muted-foreground">
            {to && new Date(to).toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", hour: "numeric" })}
            <span className="@max-lg:hidden">, </span>
            <span className="@max-lg:block">live online</span>
          </p>
        </div>
        <Countdown to={to} label="The stream starts in">
          <p className="text-2xl font-semibold">We are live. Come and watch.</p>
        </Countdown>
        <Button className="justify-self-start">Save a place</Button>
      </div>
      </div>
    </Card>
  );
}
