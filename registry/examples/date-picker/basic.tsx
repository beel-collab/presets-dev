"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { useToday } from "@/components/presets/calendar";
import { DatePicker } from "@/components/presets/date-picker";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function DatePickerBasic() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="flex w-full max-w-xs flex-col gap-5" onFormSubmit={(values) => setSaved(`Task added for ${values.due}.`)}>
      <Field name="task">
        <FieldLabel>Task</FieldLabel>
        <Input defaultValue="Send the invoice to Lumen Labs" required />
        <FieldError match="valueMissing">Enter a task.</FieldError>
      </Field>
      <Field name="due">
        <FieldLabel>Due date</FieldLabel>
        {/* Above the field, so the open calendar does not cover it. */}
        <FieldDescription>Try “tomorrow”, “next friday” or “jan 5”.</FieldDescription>
        <DatePicker required min={useToday()} />
        <FieldError match="valueMissing">Pick a due date.</FieldError>
        {/* Says why typed text cannot be used. */}
        <FieldError match="customError" />
      </Field>
      <Button type="submit" className="self-start">
        Add task
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {saved}
      </p>
    </Form>
  );
}
