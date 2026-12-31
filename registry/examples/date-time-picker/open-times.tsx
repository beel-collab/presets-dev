"use client";

import { useState } from "react";
import { useToday } from "@/components/presets/calendar";
import { addDays, getWeekday } from "@/components/presets/calendar-dates";
import { DateTimePicker, useNow } from "@/components/presets/date-time-picker";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";

// Sample content. Replace it with the times that are taken in your calendar.
const taken = ["10:00", "10:30", "13:00", "15:30"];

const isWeekend = (date: string) => [0, 6].includes(getWeekday(date));

/** The value is "2026-12-24T15:00", so the time starts at the 11th letter. */
function isClosed(value: string) {
  const time = value.slice(11, 16);
  return time < "09:00" || time >= "17:00" || taken.includes(time);
}

export default function DateTimePickerOpenTimes() {
  const [start, setStart] = useState<string | null>(null);
  const today = useToday();

  return (
    <Field name="start" className="max-w-118.5">
      <FieldLabel>Call with Paige Nash</FieldLabel>
      <DateTimePicker
        value={start}
        onValueChange={setStart}
        min={useNow()}
        max={today && addDays(today, 60)}
        isDateDisabled={isWeekend}
        isTimeDisabled={isClosed}
      />
      <FieldDescription>30 minutes, on weekdays from 9 AM to 5 PM.</FieldDescription>
      <FieldError match="customError" />
    </Field>
  );
}
