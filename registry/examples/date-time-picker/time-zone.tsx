"use client";

import { useState } from "react";
import { DateTimePicker } from "@/components/presets/date-time-picker";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";

const offices = [
  { city: "Berlin", timeZone: "Europe/Berlin" },
  { city: "Tokyo", timeZone: "Asia/Tokyo" },
];

export default function DateTimePickerTimeZone() {
  const [start, setStart] = useState<string | null>("2027-03-12T09:00-05:00");

  return (
    <div className="flex w-full max-w-118.5 flex-col gap-4">
      <Field name="start">
        <FieldLabel>Company meeting starts</FieldLabel>
        <DateTimePicker timeZone="America/New_York" value={start} onValueChange={setStart} />
        <FieldError match="customError" />
      </Field>
      <dl className="grid gap-2 rounded-xl bg-secondary px-4 py-3 text-sm">
        {offices.map(({ city, timeZone }) => (
          <div key={city} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{city}</dt>
            <dd className="tabular-nums">{start ? writeTime(start, timeZone) : "No time yet"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** With a time zone the value is one exact moment, so it can be written for any place. */
function writeTime(value: string, timeZone: string) {
  const day = new Intl.DateTimeFormat("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(new Date(value));
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(new Date(value));
  // Safari joins the two in another way than the server, and some versions put a narrow space before PM.
  return `${day}, ${time.replace(/\u202f/g, " ")}`;
}
