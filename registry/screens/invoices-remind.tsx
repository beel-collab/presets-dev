"use client";

import { type RefObject, useState } from "react";
import { dayWriter, moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { Field, FieldLabel } from "@/components/presets/field";
import { numberOf } from "@/components/presets/invoices-list";
import { type Business, currency, locale, useBusiness } from "@/components/presets/invoices-business";
import { addUp, daysBetween, type Invoice } from "@/components/presets/invoices-sums";
import { Textarea } from "@/components/presets/textarea";

const money = moneyWriter(locale, currency);
const day = dayWriter(locale);
const words = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });

/** The words get a little firmer when it is not the first reminder. */
function write(invoice: Invoice, business: Business, today: string) {
  const what = `Invoice ${numberOf(invoice, business.prefix)} for ${money(addUp(invoice).total)}`;
  const when = invoice.due < today ? `was due on ${day(invoice.due)}` : `is due on ${day(invoice.due)}`;
  const ask =
    invoice.due >= today
      ? "This is only a short note, so it does not get lost."
      : invoice.reminders.length > 0
        ? "We wrote to you about it before. Please pay it this week, or tell us what is wrong."
        : "Maybe it got lost. Could you have a look?";
  return `Hello,\n\n${what} ${when}. ${ask}\n\nThank you,\n${business.name}`;
}

export interface RemindDialogProps {
  invoice: Invoice;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Sends the email. Throw an error when it did not go out. */
  onSend: (message: string) => Promise<unknown>;
  finalFocus: RefObject<HTMLElement | null>;
}

/** Shows the email before it goes out, so people can change the words. */
export function RemindDialog({ invoice, open, onOpenChange, onSend, finalFocus }: RemindDialogProps) {
  const [isSending, setIsSending] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  async function send(message: string) {
    if (isSending) return;
    setIsSending(true);
    setHasFailed(false);
    try {
      await onSend(message);
      onOpenChange(false);
    } catch {
      setHasFailed(true);
    }
    setIsSending(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // It stays open until there is an answer, so the words are not lost.
        if (isSending) return;
        setHasFailed(false);
        onOpenChange(next);
      }}
    >
      <DialogContent finalFocus={finalFocus}>
        <Message invoice={invoice} isSending={isSending} hasFailed={hasFailed} onSend={send} />
      </DialogContent>
    </Dialog>
  );
}

function Message({ invoice, isSending, hasFailed, onSend }: { invoice: Invoice; isSending: boolean; hasFailed: boolean; onSend: (message: string) => void }) {
  const { business, today } = useBusiness();
  const [message, setMessage] = useState(() => write(invoice, business, today));
  const last = invoice.reminders.at(-1);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Send a reminder</DialogTitle>
        <DialogDescription className="wrap-anywhere">
          To {invoice.customer.email}
          {last && `. The last one went out ${words.format(-daysBetween(last, today), "day")}.`}
        </DialogDescription>
      </DialogHeader>
      <Field>
        <FieldLabel className="sr-only">Message</FieldLabel>
        <Textarea value={message} onChange={(event) => setMessage(event.target.value)} className="min-h-52" />
      </Field>
      <p role="alert" className="text-sm text-pretty text-destructive empty:hidden">
        {hasFailed && "The reminder did not go out. Check your connection and try again."}
      </p>
      <DialogFooter>
        <DialogClose render={<Button variant="secondary" disabled={isSending} focusableWhenDisabled />}>Cancel</DialogClose>
        <Button loading={isSending} disabled={!message.trim()} focusableWhenDisabled onClick={() => onSend(message)}>
          Send reminder
        </Button>
      </DialogFooter>
    </>
  );
}
