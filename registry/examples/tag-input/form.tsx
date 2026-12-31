"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { TagInput } from "@/components/presets/tag-input";

export default function TagInputForm() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="flex w-full max-w-sm flex-col gap-4" onFormSubmit={(values) => setSaved(`Saved ${values.topics.join(", ")}.`)}>
      <Field name="topics">
        <FieldLabel>Topics</FieldLabel>
        <TagInput
          required
          placeholder="Design, research"
          validate={(topic) => (topic.length > 24 ? "Keep a topic under 24 letters." : undefined)}
        />
        <FieldError match="valueMissing">Add at least one topic.</FieldError>
      </Field>
      <Button type="submit">Save</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved}
      </p>
    </Form>
  );
}
