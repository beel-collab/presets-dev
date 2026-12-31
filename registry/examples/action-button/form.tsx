"use client";

import { type FormEvent, useState } from "react";
import { ActionButton, type ActionStatus } from "@/components/presets/action-button";
import { Field, FieldDescription, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

export default function ActionButtonForm() {
  const [status, setStatus] = useState<ActionStatus>("idle");

  async function save(event: FormEvent) {
    event.preventDefault();
    if (status === "working") return;
    setStatus("working");
    // Stands in for your server.
    await new Promise((done) => setTimeout(done, 900));
    setStatus("done");
  }

  return (
    <form onSubmit={save} className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <Field>
        <FieldLabel>Name of your workspace</FieldLabel>
        <div className="flex w-full gap-2">
          {/* A change makes "Saved" untrue, so the button goes back. */}
          <Input defaultValue="Presets" onChange={() => setStatus("idle")} />
          <ActionButton type="submit" status={status} words={{ working: "Saving", done: "Saved" }}>
            Save name
          </ActionButton>
        </div>
        <FieldDescription>People see it on invoices and in emails.</FieldDescription>
      </Field>
    </form>
  );
}
