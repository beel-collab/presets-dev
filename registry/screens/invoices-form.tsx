"use client";

import { type KeyboardEvent, useEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import { DatePicker } from "@/components/presets/date-picker";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { InvoicesCustomer } from "@/components/presets/invoices-customer";
import { InvoicesLine } from "@/components/presets/invoices-line";
import { Paper } from "@/components/presets/invoices-paper";
import { currency, locale, useBusiness } from "@/components/presets/invoices-business";
import { type Customer, findProblems, type Invoice, type InvoiceLine } from "@/components/presets/invoices-sums";
import { NumberInput } from "@/components/presets/invoices-number";
import { Textarea } from "@/components/presets/textarea";
import { toast } from "@/components/presets/toast";

export interface InvoiceFormProps {
  invoice: Invoice;
  /** Everyone who got an invoice before. */
  customers: Customer[];
  /** How often people tried to send it. After the first time, the form says what is missing. */
  tries: number;
  onChange: (part: Partial<Invoice> | ((invoice: Invoice) => Partial<Invoice>)) => void;
}

const newLine = (): InvoiceLine => ({ id: crypto.randomUUID(), text: "", quantity: 1, price: null });

/** A draft. People write straight on the sheet that the customer gets. */
export function InvoiceForm({ invoice, customers, tries, onChange }: InvoiceFormProps) {
  const { customer, lines, note, due, taxRate } = invoice;
  const { today } = useBusiness();
  const sheet = useRef<HTMLDivElement>(null);
  const goTo = useRef<string>(undefined);
  const problems = tries > 0 ? findProblems(invoice, today) : undefined;

  // The keyboard goes to the line that was added, or next to the one that was removed.
  useEffect(() => {
    if (!goTo.current) return;
    sheet.current?.querySelector<HTMLElement>(`[data-line="${goTo.current}"] input`)?.focus();
    goTo.current = undefined;
  });

  useEffect(() => {
    if (tries > 0) sheet.current?.querySelector<HTMLElement>("input[aria-invalid=true]")?.focus();
  }, [tries]);

  const changeLine = (id: string, part: Partial<InvoiceLine>) =>
    onChange((now) => ({ lines: now.lines.map((line) => (line.id === id ? { ...line, ...part } : line)) }));

  function addLine() {
    const line = newLine();
    goTo.current = line.id;
    onChange((now) => ({ lines: [...now.lines, line] }));
  }

  function removeLine(line: InvoiceLine) {
    const at = lines.indexOf(line);
    // One line always stays, so there is a place to write.
    const next = lines[at + 1] ?? lines[at - 1] ?? newLine();
    goTo.current = next.id;
    onChange((now) => {
      const rest = now.lines.filter(({ id }) => id !== line.id);
      return { lines: rest.length ? rest : [next] };
    });
    if (!line.text && line.price === null) return;
    toast(line.text ? `Removed “${line.text}”` : "Line removed", {
      action: { label: "Undo", onClick: () => onChange((now) => ({ lines: now.lines.toSpliced(at, 0, line) })) },
    });
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    // Enter goes to the next line, as on paper. On the last one it adds a line.
    if (event.key !== "Enter" || event.defaultPrevented || !(event.target instanceof HTMLInputElement)) return;
    event.preventDefault();
    const at = lines.findIndex(({ id }) => id === (event.target as HTMLElement).closest<HTMLElement>("[data-line]")?.dataset.line);
    if (lines[at + 1]) sheet.current?.querySelector<HTMLElement>(`[data-line="${lines[at + 1].id}"] input`)?.focus();
    else addLine();
  }

  return (
    <div ref={sheet}>
      <Paper
        invoice={invoice}
        number="Draft"
        customer={<InvoicesCustomer customer={customer} customers={customers} problems={problems} onChange={(part) => onChange((now) => ({ customer: { ...now.customer, ...part } }))} />}
        dates={
          <Field invalid={Boolean(problems?.due)}>
            <FieldLabel>To pay by</FieldLabel>
            <DatePicker value={due || null} min={today} locale={locale} onValueChange={(day) => onChange({ due: day ?? "" })} />
            <FieldError match={Boolean(problems?.due)}>{problems?.due}</FieldError>
          </Field>
        }
        lines={
          <>
            <ul onKeyDown={onKeyDown} className="@max-lg/paper:divide-y @max-lg/paper:border-y @lg/paper:pt-1.5">
              {lines.map((line, index) => (
                <InvoicesLine
                  key={line.id}
                  line={line}
                  position={index + 1}
                  isWrong={problems?.line?.id === line.id}
                  canRemove={lines.length > 1 || Boolean(line.text) || line.price !== null}
                  currency={currency}
                  locale={locale}
                  onChange={(part) => changeLine(line.id, part)}
                  onRemove={() => removeLine(line)}
                />
              ))}
            </ul>
            <p role="status" className="text-sm text-destructive not-empty:pt-2">
              {problems?.line?.text ?? problems?.total}
            </p>
            <Button variant="ghost" size="sm" className="mt-2 -ml-2 px-2 text-muted-foreground" onClick={addLine}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add line
            </Button>
          </>
        }
        tax={
          <span className="flex items-center gap-2">
            Tax
            <NumberInput
              aria-label="Tax in percent"
              locale={locale}
              max={100}
              value={taxRate / 100}
              onValueChange={(rate) => onChange({ taxRate: Math.round((rate ?? 0) * 100) })}
              className="h-8 w-16"
            />
            %
          </span>
        }
        note={
          <Field>
            <FieldLabel>Note</FieldLabel>
            <Textarea value={note} onChange={(event) => onChange({ note: event.target.value })} placeholder="A few words for the customer" className="min-h-16" />
          </Field>
        }
      />
    </div>
  );
}

