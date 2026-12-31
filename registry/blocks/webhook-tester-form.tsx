"use client";

import { type FormEvent, type RefObject, useId, useRef } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Switch } from "@/components/presets/switch";
import { Textarea } from "@/components/presets/textarea";
import type { WebhookEvent } from "@/components/presets/webhook-tester-words";

export interface TestDraft {
  url: string;
  event: string;
  /** What people wrote for each event, so nothing is lost when they switch. */
  data: Record<string, string>;
  headers: { id: number; name: string; value: string }[];
  wrongSignature: boolean;
}

export interface TestFormProps {
  draft: TestDraft;
  onChange: (draft: Partial<TestDraft>) => void;
  events: WebhookEvent[];
  /** What is wrong. Only filled after people tried to send. */
  problems: { url?: string; data?: string };
  sending: boolean;
  onSend: () => void;
  form: RefObject<HTMLFormElement | null>;
}

export const writeData = (data: unknown) => JSON.stringify(data, null, 2);

export function TestForm({ draft, onChange, events, problems, sending, onSend, form }: TestFormProps) {
  const { url, event, data, headers, wrongSignature } = draft;
  const id = useId();
  const add = useRef<HTMLButtonElement>(null);
  const current = events.find(({ name }) => name === event) ?? events[0];
  const example = writeData(current?.data);
  const text = data[event] ?? example;
  const changeHeader = (at: number, to: object) => onChange({ headers: headers.map((header, index) => (index === at ? { ...header, ...to } : header)) });

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        onSend();
      }}
      className="flex min-w-0 flex-col gap-5 p-4 @4xl:p-5"
    >
      <Field invalid={Boolean(problems.url)}>
        <FieldLabel>Address</FieldLabel>
        <Input name="url" type="url" inputMode="url" autoComplete="off" spellCheck={false} value={url} onValueChange={(url) => onChange({ url })} placeholder="https://example.com/hooks" className="font-mono max-sm:tracking-tighter sm:text-sm" />
        <FieldError match={Boolean(problems.url)}>{problems.url}</FieldError>
      </Field>

      <Field>
        <FieldLabel>Event</FieldLabel>
        <Select value={event} onValueChange={(event) => event && onChange({ event })}>
          <SelectTrigger>
            <SelectValue className="font-mono sm:text-sm" />
          </SelectTrigger>
          <SelectContent>
            {events.map(({ name, when }) => (
              <SelectItem key={name} value={name}>
                <span className="font-mono text-xs">{name}</span>
                <span className="block text-xs text-muted-foreground in-data-[slot=select-value]:hidden">{when}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Field>

      <Field invalid={Boolean(problems.data)}>
        <div className="flex h-4 w-full items-center justify-between">
          <FieldLabel>Data</FieldLabel>
          {text !== example && (
            <Button
              variant="ghost"
              size="sm"
              className="-my-2 -mr-2 text-muted-foreground"
              onClick={() => {
                flushSync(() => onChange({ data: { ...data, [event]: example } }));
                form.current?.querySelector<HTMLElement>("[data-slot=select-trigger]")?.focus({ preventScroll: true });
              }}
            >
              Back to the example
            </Button>
          )}
        </div>
        <Textarea
          name="data"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={text}
          onChange={(change) => onChange({ data: { ...data, [event]: change.target.value } })}
          className="max-h-80 font-mono leading-5.5 [tab-size:2] max-sm:tracking-tighter sm:text-xs"
        />
        <FieldError match={Boolean(problems.data)}>{problems.data}</FieldError>
        <FieldDescription className="text-balance">We add the id, the event and the time around it.</FieldDescription>
      </Field>

      <fieldset className="min-w-0">
        <legend className="text-sm leading-none font-medium">Extra headers</legend>
        <ul className="mt-2 flex flex-col gap-2 empty:hidden">
          {headers.map(({ id, name, value }, index) => (
            <li key={id} className="flex gap-2">
              <Input aria-label={`Name of header ${index + 1}`} placeholder="x-name" autoComplete="off" spellCheck={false} autoCapitalize="off" value={name} onValueChange={(name) => changeHeader(index, { name: name.replace(/[^\w-]/g, "") })} className="min-w-0 flex-1 font-mono sm:text-sm" />
              <Input aria-label={`Value of header ${index + 1}`} placeholder="Value" autoComplete="off" spellCheck={false} autoCapitalize="off" value={value} onValueChange={(value) => changeHeader(index, { value })} className="min-w-0 flex-1 font-mono sm:text-sm" />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remove header ${index + 1}`}
                className="text-muted-foreground"
                onClick={() => {
                  flushSync(() => onChange({ headers: headers.filter((_, other) => other !== index) }));
                  add.current?.focus();
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </Button>
            </li>
          ))}
        </ul>
        <Button
          ref={add}
          variant="secondary"
          size="sm"
          className="mt-2.5 pointer-coarse:h-10"
          onClick={(event) => {
            const next = Math.max(0, ...headers.map(({ id }) => id)) + 1;
            flushSync(() => onChange({ headers: [...headers, { id: next, name: "", value: "" }] }));
            // On a phone this would open the keyboard before people ask for it.
            if (event.detail === 0) form.current?.querySelector<HTMLElement>("fieldset li:last-child input")?.focus();
          }}
        >
          Add a header
        </Button>
      </fieldset>

      <div className="flex items-center gap-3 rounded-lg bg-muted px-3.5 py-3">
        <div className="min-w-0 flex-1 text-sm">
          <label htmlFor={id} className="font-medium">
            Send a wrong signature
          </label>
          <p id={`${id}-help`} className="text-xs text-pretty text-muted-foreground">
            Your server should refuse it.
          </p>
        </div>
        <Switch id={id} aria-describedby={`${id}-help`} checked={wrongSignature} onCheckedChange={(wrongSignature) => onChange({ wrongSignature })} />
      </div>

      <Button type="submit" size="lg" loading={sending} disabled={events.length === 0} className="w-full">
        Send test event
      </Button>
    </form>
  );
}
