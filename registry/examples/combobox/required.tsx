"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Combobox, ComboboxContent, ComboboxInput, ComboboxItem } from "@/components/presets/combobox";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";

const languages = ["Arabic", "English", "French", "Hindi", "Portuguese", "Spanish"];

export default function ComboboxRequired() {
  const [saved, setSaved] = useState(false);

  return (
    <Form className="flex w-full max-w-xs flex-col gap-4" onFormSubmit={() => setSaved(true)}>
      <Field name="language">
        <FieldLabel>Language</FieldLabel>
        <Combobox items={languages} required>
          <ComboboxInput />
          <ComboboxContent>
            {(language: string) => (
              <ComboboxItem key={language} value={language}>
                {language}
              </ComboboxItem>
            )}
          </ComboboxContent>
        </Combobox>
        <FieldError match="valueMissing">Choose a language from the list.</FieldError>
      </Field>
      <Button type="submit">Continue</Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {saved ? "Saved." : ""}
      </p>
    </Form>
  );
}
