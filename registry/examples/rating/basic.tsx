"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Field, FieldLabel, Form } from "@/components/presets/field";
import { Rating } from "@/components/presets/rating";
import { Textarea } from "@/components/presets/textarea";

export default function RatingBasic() {
  const [sent, setSent] = useState("");

  return (
    <Form className="flex w-full max-w-md flex-col gap-5 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4" onFormSubmit={(values) => setSent(`Thanks. You gave ${values.stars} out of 5.`)}>
      <div className="flex items-center gap-4">
        <Avatar name="Paige Nash" size="lg" aria-hidden="true" />
        <div className="min-w-0">
          <p className="truncate font-semibold">One invoice for the whole year</p>
          <p className="mt-0.5 text-sm text-muted-foreground">Answered by Paige Nash</p>
        </div>
      </div>
      <Field name="stars">
        <FieldLabel>How was our answer?</FieldLabel>
        <Rating required step={0.5} defaultValue={4.5} labels={["Bad", "Not great", "Okay", "Good", "Great"]} />
      </Field>
      <Field name="review">
        <FieldLabel>Tell us more</FieldLabel>
        <Textarea rows={3} defaultValue="Quick and clear. I looked for this in the settings first, and could not find it there." />
      </Field>
      <div className="flex items-center gap-3">
        <Button type="submit">Send answer</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {sent}
        </p>
      </div>
    </Form>
  );
}
