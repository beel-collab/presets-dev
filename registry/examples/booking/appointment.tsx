"use client";

import { Booking } from "@/components/presets/booking";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { book, slots, talks } from "./sample";

export default function BookingAppointment() {
  return (
    <Booking title="What does your bike need?" choices={talks} times={slots} most={1} where="Yard 3, Portland" onBook={book}>
      <Field name="bike">
        <FieldLabel note="Optional">What kind of bike is it?</FieldLabel>
        <Input />
      </Field>
    </Booking>
  );
}
