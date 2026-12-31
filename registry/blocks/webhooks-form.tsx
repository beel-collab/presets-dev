"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { MultiSelect } from "@/components/presets/multi-select";

export interface AddressDraft {
  url: string;
  events: string[];
}

function checkUrl(value: unknown, taken: string[]) {
  const text = String(value ?? "").trim();
  if (!text) return "Enter an address.";
  const url = URL.canParse(text) ? new URL(text) : null;
  if (!url || !/^https?:$/.test(url.protocol)) return "Enter a full address, like https://example.com/hook.";
  if (/^(localhost|127\.|10\.|192\.168\.|\[::1\])/.test(url.hostname) || !url.hostname.includes(".")) return "We can’t reach an address on your own computer or network.";
  if (url.protocol === "http:") return "Use https, so nobody can read the messages on the way.";
  return taken.some((one) => URL.canParse(one) && new URL(one).href === url.href) ? "This address is already in the list." : null;
}

interface AddressFormProps {
  first?: AddressDraft;
  /** The events people can choose. */
  choices: string[];
  /** Addresses that are already in the list. */
  taken: string[];
  onSubmit: (draft: AddressDraft) => Promise<unknown>;
  onCancel: () => void;
}

export function AddressForm({ first, choices, taken, onSubmit, onCancel }: AddressFormProps) {
  const [chosen, setChosen] = useState(first?.events ?? []);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const [noEvents, setNoEvents] = useState(false);

  return (
    <Form<{ url: string }>
      className="flex flex-col gap-5"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented && state !== "busy") onCancel();
      }}
      onFormSubmit={async ({ url }) => {
        if (state === "busy") return;
        if (chosen.length === 0) return setNoEvents(true);
        setState("busy");
        try {
          await onSubmit({ url: new URL(url.trim()).href, events: chosen });
        } catch {
          setState("failed");
        }
      }}
    >
      <div className="grid gap-x-4 gap-y-5 @2xl:grid-cols-2">
        <Field name="url" validate={(value) => checkUrl(value, taken)}>
          <FieldLabel>Address</FieldLabel>
          {/* It opens because people asked for it, so they can start typing. */}
          <Input autoFocus inputMode="url" autoComplete="off" spellCheck={false} defaultValue={first?.url} placeholder="https://" className="font-mono sm:text-xs" />
          <FieldError />
        </Field>
        <Field name="events" invalid={noEvents || undefined}>
          <FieldLabel>Send a message after</FieldLabel>
          <MultiSelect
            items={choices.map((value) => ({ value, label: value }))}
            value={chosen}
            onValueChange={(next) => {
              setChosen(next);
              setNoEvents(false);
            }}
            placeholder="Choose events"
          />
          {noEvents && <FieldError match>Choose at least one event.</FieldError>}
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={state === "busy"}>
          {first ? "Save" : "Add address"}
        </Button>
        <Button variant="ghost" disabled={state === "busy"} onClick={onCancel}>
          Cancel
        </Button>
        <p role="alert" className="text-sm text-destructive">
          {state === "failed" && "That didn’t save. Try again."}
        </p>
      </div>
    </Form>
  );
}
