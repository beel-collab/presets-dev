"use client";

import { type FormEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { ContactIcon, InPlace, Section } from "@/components/presets/contacts-fields";
import { type Deal, newId, openStages, type Stage } from "@/components/presets/contacts-state";
import { Input } from "@/components/presets/input";
import { MoneyInput } from "@/components/presets/money-input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/presets/select";

const currency = "USD";

export function writeMoney(cents: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(cents / 100);
}

interface ContactsDealsProps {
  deals: Deal[];
  locale: string;
  onChange: (deals: Deal[], text: string) => void;
  /** The deal ends, won or lost. */
  onClose: (deal: Deal, isWon: boolean) => void;
}

/** The deals that are still open. The three lines show how far one is. */
export function ContactsDeals({ deals, locale, onChange, onClose }: ContactsDealsProps) {
  const [draft, setDraft] = useState<{ title: string; amount: number | null }>();
  const add = useRef<HTMLButtonElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const total = deals.reduce((sum, { amount }) => sum + amount, 0);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!draft?.title.trim()) return title.current?.focus();
    onChange([...deals, { id: newId(), title: draft.title.trim(), amount: draft.amount ?? 0, stage: "Talking" }], `Added the deal “${draft.title.trim()}”`);
    leave();
  }

  function leave() {
    setDraft(undefined);
    requestAnimationFrame(() => add.current?.focus());
  }

  return (
    <Section
      title="Open deals"
      extra={total > 0 && <p className="text-sm text-muted-foreground tabular-nums">{writeMoney(total, locale)}</p>}
    >
      <ul className="mb-2 space-y-2 empty:hidden">
        {deals.map((deal) => (
          <li key={deal.id} className="rounded-lg bg-muted py-2 pr-3 pl-3 dark:bg-card">
            <div className="flex items-center gap-3">
              <InPlace label="Deal" value={deal.title} check={(text) => (text ? undefined : "A deal needs a name.")} onSave={(text) => onChange(deals.map((one) => (one.id === deal.id ? { ...one, title: text } : one)), `Renamed the deal “${text}”`)} className="font-medium" />
              <p className="shrink-0 text-sm font-semibold tabular-nums">{writeMoney(deal.amount, locale)}</p>
            </div>
            <Select
              value={deal.stage as string}
              onValueChange={(stage) => {
                if (stage === "Won" || stage === "Lost") {
                  onClose(deal, stage === "Won");
                  requestAnimationFrame(() => add.current?.focus());
                } else if (stage) onChange(deals.map((one) => (one.id === deal.id ? { ...one, stage: stage as Stage } : one)), `“${deal.title}” is now: ${stage}`);
              }}
            >
              <SelectTrigger aria-label={`How far is “${deal.title}”`} className="-ml-2 h-8 w-auto border-0 bg-transparent px-2 text-sm pointer-coarse:h-10">
                <span className="flex items-center gap-2.5 text-muted-foreground">
                  <span aria-hidden="true" className="flex gap-0.5">
                    {openStages.map((stage, index) => (
                      <span key={stage} className={index <= openStages.indexOf(deal.stage) ? "h-1 w-4 rounded-full bg-primary" : "h-1 w-4 rounded-full bg-input"} />
                    ))}
                  </span>
                  {deal.stage}
                </span>
              </SelectTrigger>
              <SelectContent>
                {[...openStages, "Won", "Lost"].map((stage) => (
                  <SelectItem key={stage} value={stage}>
                    {stage}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </li>
        ))}
      </ul>
      {draft ? (
        <form
          onSubmit={submit}
          onKeyDown={(event) => {
            if (event.key !== "Escape") return;
            event.stopPropagation();
            leave();
          }}
          className="flex flex-col gap-2 pt-1"
        >
          <Input ref={title} autoFocus aria-label="What they want to buy" placeholder="What they want to buy" autoComplete="off" value={draft.title} onValueChange={(text) => setDraft({ ...draft, title: text })} />
          <MoneyInput aria-label="How much" placeholder="How much" currency={currency} locale={locale} value={draft.amount} onValueChange={(amount) => setDraft({ ...draft, amount })} />
          <div className="flex gap-2">
            <Button type="submit" size="sm">
              Add deal
            </Button>
            <Button size="sm" variant="ghost" onClick={leave}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <button
          ref={add}
          type="button"
          onClick={() => setDraft({ title: "", amount: null })}
          className="-mx-2 flex h-8 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 pointer-coarse:h-11"
        >
          <ContactIcon path="M12 5v14M5 12h14" />
          Add a deal
        </button>
      )}
    </Section>
  );
}
