"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { CardFields, type SavedCard } from "@/components/presets/card-fields";
import { Form } from "@/components/presets/field";

// Stands in for your payment provider. It gets the box with the fields, and gives back an id, never the number.
async function saveCard(fields: HTMLElement): Promise<SavedCard> {
  const number = fields.querySelector<HTMLInputElement>("[autocomplete=cc-number]")?.value ?? "";
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (number.endsWith("0002")) throw new Error("declined");
  return { id: "sample-card", last4: number.slice(-4), expires: "2030-08" };
}

export default function CardFieldsBasic() {
  const fields = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  async function save() {
    if (busy || !fields.current) return;
    setBusy(true);
    setNote("");
    try {
      const { last4 } = await saveCard(fields.current);
      setNote(`Saved the card that ends in ${last4}.`);
    } catch {
      setNote("The bank declined this card. Use another one.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Form className="flex w-full max-w-sm flex-col gap-5" onFormSubmit={save}>
      <CardFields ref={fields} inert={busy} />
      <Button type="submit" loading={busy}>
        Save card
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:hidden">
        {note}
      </p>
    </Form>
  );
}
