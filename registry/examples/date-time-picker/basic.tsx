"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { DateTimePicker, useNow } from "@/components/presets/date-time-picker";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";

export default function DateTimePickerBasic() {
  const [planned, setPlanned] = useState("");

  return (
    <Form className="flex w-full max-w-118.5 flex-col gap-5" onFormSubmit={({ publishAt }) => setPlanned(`Planned for ${publishAt}.`)}>
      <div className="flex gap-3 rounded-xl bg-secondary p-4">
        <Avatar name="Lena Hoff" aria-hidden="true" />
        <div className="min-w-0 text-sm">
          <p className="font-medium">Lena Hoff</p>
          <p className="mt-0.5 text-pretty">Version 4.2 is out. Import files of any size, and sign in with a passkey instead of a password.</p>
        </div>
      </div>
      <Field name="publishAt">
        <FieldLabel>Goes out</FieldLabel>
        <DateTimePicker required min={useNow()} />
        <FieldDescription>Try “tomorrow 3pm” or “fri 14:30”.</FieldDescription>
        <FieldError match="valueMissing">Choose when the post goes out.</FieldError>
        {/* Says what is missing, or why typed text cannot be used. */}
        <FieldError match="customError" />
      </Field>
      <Button type="submit" className="self-start">
        Plan post
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {planned}
      </p>
    </Form>
  );
}
