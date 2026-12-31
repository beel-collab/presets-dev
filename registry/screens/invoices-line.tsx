"use client";

import { Button } from "@/components/presets/button";
import { Field } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { NumberInput } from "@/components/presets/invoices-number";
import { lineGrid, money } from "@/components/presets/invoices-paper";
import { type InvoiceLine, lineTotal } from "@/components/presets/invoices-sums";
import { MoneyInput } from "@/components/presets/money-input";

export interface InvoicesLineProps {
  line: InvoiceLine;
  /** Starts at 1. */
  position: number;
  isWrong: boolean;
  canRemove: boolean;
  currency: string;
  locale: string;
  onChange: (part: Partial<InvoiceLine>) => void;
  onRemove: () => void;
}

/** One line of a draft. With little room, the numbers go under the text. */
export function InvoicesLine({ line, position, isWrong, canRemove, currency, locale, onChange, onRemove }: InvoicesLineProps) {
  return (
    <li
      data-line={line.id}
      className={`group/line relative grid grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-2 py-3 @lg/paper:gap-3 @lg/paper:py-1 ${lineGrid}`}
    >
      <Field invalid={isWrong && !line.text.trim()} className="@max-lg/paper:col-span-2">
        <Input aria-label={`Line ${position}, what`} placeholder="What it is" value={line.text} onValueChange={(text) => onChange({ text })} />
      </Field>
      <Field invalid={isWrong && !line.quantity} className="@max-lg/paper:row-start-2">
        <NumberInput aria-label={`Line ${position}, quantity`} locale={locale} value={line.quantity} onValueChange={(quantity) => onChange({ quantity })} />
      </Field>
      <Field invalid={isWrong && line.price === null} className="@max-lg/paper:row-start-2">
        <MoneyInput
          aria-label={`Line ${position}, price for one`}
          currency={currency}
          locale={locale}
          // Below zero is a discount.
          min={-100_000_000}
          value={line.price}
          onValueChange={(price) => onChange({ price })}
          className="[&_input]:text-right"
        />
      </Field>
      <span className="text-right tabular-nums @max-lg/paper:row-start-2 @max-lg/paper:min-w-20">{money(lineTotal(line))}</span>
      {canRemove && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Remove line ${position}`}
          onClick={onRemove}
          className="text-muted-foreground transition-opacity @max-lg/paper:col-start-3 @max-lg/paper:row-start-1 @max-lg/paper:-mr-2 @max-lg/paper:justify-self-end @lg/paper:absolute @lg/paper:-right-9 @lg/paper:size-8 @lg/paper:[@media(hover:hover)]:opacity-0 @lg/paper:[@media(hover:hover)]:group-focus-within/line:opacity-100 @lg/paper:[@media(hover:hover)]:group-hover/line:opacity-100"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Button>
      )}
    </li>
  );
}
