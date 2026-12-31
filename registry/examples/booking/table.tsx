"use client";

import { Booking } from "@/components/presets/booking";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { book, evenings, seats } from "./sample";

export default function BookingTable() {
  return (
    <Booking title="Where would you like to sit?" choices={seats} times={evenings} defaultPeople={2} most={6} free="Pay after dinner" where="8 Harbor Street, Portland" onBook={book}>
      <Field name="allergies">
        <FieldLabel note="Optional">Allergies</FieldLabel>
        <Input />
      </Field>
    </Booking>
  );
}
