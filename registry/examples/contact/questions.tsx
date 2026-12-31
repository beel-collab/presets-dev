"use client";

import { Contact, type ContactMessage } from "@/components/presets/contact";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

// Stands in for your server. The day and the number of guests are in answers.
const send = (_: ContactMessage) => new Promise<void>((resolve) => setTimeout(resolve, 1000));

export default function ContactQuestions() {
  return (
    <Contact onSend={send} title="Have the room to yourselves" text="For 12 to 30 people, on any evening but Saturday. We answer with a menu and a price within a day." email="events@example.com">
      <div className="grid gap-5 @lg:grid-cols-2">
        <Field name="day">
          <FieldLabel>Which day?</FieldLabel>
          <Input type="date" required />
          <FieldError match="valueMissing">Pick a day.</FieldError>
        </Field>
        <Field name="guests">
          <FieldLabel>How many guests?</FieldLabel>
          <Input type="number" min={12} max={30} required />
          <FieldError match="valueMissing">Enter how many come.</FieldError>
          <FieldError match="rangeUnderflow">The room is for 12 people or more.</FieldError>
          <FieldError match="rangeOverflow">The room has space for 30.</FieldError>
        </Field>
      </div>
    </Contact>
  );
}
