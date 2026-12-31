"use client";

import { type FormEvent, type Ref, useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

/** What is wrong with an address, or nothing. */
export function checkAddress(text: string, taken: string[]) {
  if (!text) return "Paste the address of the server.";
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    return "An address looks like https://tools.example.com/mcp.";
  }
  const isHere = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(isHere && url.protocol === "http:")) return "Use an address that starts with https://, so nobody can read along.";
  if (url.username || url.password) return "Take the password out of the address. You sign in on the next step.";
  if (taken.includes(url.href.replace(/\/$/, ""))) return "This server is in your list already.";
}

export interface AddServerProps {
  addresses: string[];
  busy: boolean;
  inputRef: Ref<HTMLInputElement>;
  onAdd: (address: string) => void;
  onCancel: () => void;
  onEdit: () => void;
}

/** The address of a new server. Connecting starts with one press, and shows up below it. */
export function AddServer({ addresses, busy, inputRef, onAdd, onCancel, onEdit }: AddServerProps) {
  const [address, setAddress] = useState("");
  const [error, setError] = useState<string>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    // People leave https:// out, because their browser does too.
    const typed = address.trim();
    const full = typed && !/^[a-z]+:\/\//i.test(typed) ? `https://${typed}` : typed;
    const problem = checkAddress(full, addresses);
    setAddress(full);
    setError(problem);
    if (problem) return event.currentTarget.querySelector("input")?.focus();
    onAdd(new URL(full).href.replace(/\/$/, ""));
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <Field invalid={error !== undefined}>
        <FieldLabel>Address</FieldLabel>
        <Input
          ref={inputRef}
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="https://tools.example.com/mcp"
          value={address}
          readOnly={busy}
          onValueChange={(next) => {
            setAddress(next);
            setError(undefined);
            onEdit();
          }}
          className="h-9"
        />
        <FieldError match={error !== undefined}>{error}</FieldError>
        <FieldDescription>Only add servers of people you trust. What a tool answers can steer the agent.</FieldDescription>
      </Field>
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>
          Connect
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
