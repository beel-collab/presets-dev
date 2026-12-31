"use client";

import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Input } from "@/components/presets/input";
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";

export interface PublishButtonProps {
  /** The number of the next version. */
  number: number;
  /** Variables the product has to send from now on, and those it no longer needs. */
  added: string[];
  gone: string[];
  disabled: boolean;
  /** Publishes the draft. When it fails, people can try again. */
  onPublish: (note: string) => Promise<unknown>;
}

/** Asks what changed, and warns about variables, because a missing one breaks the product and not this page. */
export function PublishButton({ number, added, gone, disabled, onPublish }: PublishButtonProps) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const popup = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state === "busy") return;
    setState("busy");
    try {
      await onPublish(note.trim());
      setOpen(false);
      setNote("");
      setState("idle");
    } catch {
      setState("failed");
    }
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // It stays open while it saves, so nobody misses that it failed.
        if (state === "busy") return;
        setState("idle");
        setOpen(next);
      }}
    >
      <PopoverTrigger render={<Button variant="outline" disabled={disabled} focusableWhenDisabled />}>Publish</PopoverTrigger>
      {/* On phones the field would open the keyboard over the text people should read first. */}
      <PopoverContent ref={popup} align="end" className="w-80" initialFocus={(from) => (from === "touch" ? popup.current : field.current)}>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <div>
            <PopoverTitle className="text-base">Publish version {number}</PopoverTitle>
            <PopoverDescription>Your product uses it at once.</PopoverDescription>
          </div>
          {(added.length > 0 || gone.length > 0) && (
            <div className="flex flex-col gap-2 rounded-lg bg-yellow-soft p-3 text-pretty text-yellow-ink">
              {added.length > 0 && (
                <p>
                  Your product has to send <Names names={added} /> now, or it stays empty.
                </p>
              )}
              {gone.length > 0 && (
                <p>
                  <Names names={gone} /> {gone.length === 1 ? "is" : "are"} no longer used.
                </p>
              )}
            </div>
          )}
          <label className="flex flex-col gap-1.5 font-medium">
            What changed?
            <Input ref={field} value={note} onValueChange={setNote} placeholder="Shorter, and warmer" maxLength={120} />
          </label>
          <p role="alert" className="text-destructive empty:hidden">
            {state === "failed" && "It was not published. Try again."}
          </p>
          <Button type="submit" loading={state === "busy"}>
            Publish version {number}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

function Names({ names }: { names: string[] }) {
  return names.map((name, index) => (
    <span key={name}>
      {index > 0 && (index === names.length - 1 ? " and " : ", ")}
      <strong className="font-semibold wrap-anywhere">{name}</strong>
    </span>
  ));
}
