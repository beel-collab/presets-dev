"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";

function Icon({ tint, children }: { tint: string; children: ReactNode }) {
  return (
    <span className={`grid size-10 place-items-center rounded-lg ${tint}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </span>
  );
}

export default function RadioCardsColumns() {
  const [saved, setSaved] = useState("");

  return (
    <Form className="@container flex w-full max-w-2xl flex-col gap-6" onFormSubmit={(values) => setSaved(`Starting with: ${values.use}.`)}>
      <Field name="use" className="gap-3">
        <FieldLabel>What will you use it for?</FieldLabel>
        <RadioCards required className="@lg:grid-cols-3">
          <RadioCard
            value="myself"
            title="Just me"
            description="Notes and tasks that only you can see."
            icon={
              <Icon tint="bg-blue-soft text-blue-ink">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20c.7-3.6 3.5-5.5 7-5.5s6.3 1.9 7 5.5" />
              </Icon>
            }
          />
          <RadioCard
            value="team"
            title="My team"
            description="Shared projects for up to 20 people."
            icon={
              <Icon tint="bg-orange-soft text-orange-ink">
                <circle cx="9" cy="8.5" r="3.5" />
                <path d="M3 19c.5-3 2.9-4.5 6-4.5s5.5 1.5 6 4.5M15.5 5.3a3.5 3.5 0 0 1 0 6.4M18 14.9c1.7.7 2.7 2.1 3 4.1" />
              </Icon>
            }
          />
          <RadioCard
            value="company"
            title="A company"
            description="Several teams, with one bill."
            icon={
              <Icon tint="bg-purple-soft text-purple-ink">
                <path d="M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M15 9h2a2 2 0 0 1 2 2v10M3 21h18M9 7.5h2M9 11.5h2M9 15.5h2" />
              </Icon>
            }
          />
        </RadioCards>
        <FieldError match="valueMissing">Choose one to go on.</FieldError>
      </Field>
      <div className="flex items-center gap-4">
        <Button type="submit">Continue</Button>
        <p role="status" className="text-sm text-muted-foreground">
          {saved}
        </p>
      </div>
    </Form>
  );
}
