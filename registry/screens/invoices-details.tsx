"use client";

import { type ReactNode, useRef, useState } from "react";
import { dayWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { InvoiceForm } from "@/components/presets/invoices-form";
import { nameOf, numberOf, StatusBadge } from "@/components/presets/invoices-list";
import { InvoicePaper } from "@/components/presets/invoices-paper";
import { RemindDialog } from "@/components/presets/invoices-remind";
import { locale, useBusiness } from "@/components/presets/invoices-business";
import { type Customer, findProblems, type Invoice, statusOf } from "@/components/presets/invoices-sums";

const day = dayWriter(locale, { month: "short", day: "numeric" });

export interface InvoiceDetailsProps {
  invoice: Invoice;
  customers: Customer[];
  isNewlyPaid: boolean;
  /** An invoice is on its way out. */
  isSending: boolean;
  onBack: () => void;
  onChange: (part: Partial<Invoice> | ((invoice: Invoice) => Partial<Invoice>)) => void;
  onSend: () => void;
  onPaid: (isPaid: boolean) => void;
  /** Sends the reminder. The dialog stays open when it throws. */
  onRemind: (message: string) => Promise<unknown>;
  onCopy: () => void;
  onDelete: () => void;
}

/** One invoice, with what people can do with it on top. */
export function InvoiceDetails({ invoice, customers, isNewlyPaid, isSending, onBack, onChange, onSend, onPaid, onRemind, onCopy, onDelete }: InvoiceDetailsProps) {
  const { business, today } = useBusiness();
  const [tries, setTries] = useState(0);
  const [isReminding, setIsReminding] = useState(false);
  const remind = useRef<HTMLButtonElement>(null);
  const status = statusOf(invoice, today);

  function send() {
    if (Object.values(findProblems(invoice, today)).some(Boolean)) setTries(tries + 1);
    else onSend();
  }

  const actions: ReactNode =
    status === "draft" ? (
      <Button loading={isSending} onClick={send}>
        Send invoice
      </Button>
    ) : (
      <>
        {status !== "paid" && (
          <Button ref={remind} variant="secondary" onClick={() => setIsReminding(true)}>
            Send reminder
          </Button>
        )}
        {/* The same button in both states, so it keeps the focus. */}
        <Button variant={status === "paid" ? "secondary" : "default"} onClick={() => onPaid(status !== "paid")}>
          {status === "paid" ? "Mark as not paid" : "Mark as paid"}
        </Button>
      </>
    );

  return (
    <div className="@container/details">
      <div className="sticky top-14 z-10 flex flex-wrap items-center gap-x-2 gap-y-3 border-b bg-background px-2 py-2.5 @3xl/invoices:top-0 @3xl/invoices:px-6">
        <Button variant="ghost" size="icon" aria-label="Back to all invoices" onClick={onBack} className="size-10 @3xl/invoices:hidden">
          <Icon path="m14 6-6 6 6 6" />
        </Button>
        <div className="min-w-0 flex-1">
          <h2 data-title tabIndex={-1} className="truncate text-lg leading-6 font-semibold tracking-tight outline-none">
            {status === "draft" ? nameOf(invoice) : `${numberOf(invoice, business.prefix)}, ${nameOf(invoice)}`}
          </h2>
          <p className="mt-1 flex">
            <StatusBadge invoice={invoice} />
          </p>
        </div>
        {/* On phones the main actions get a row of their own. */}
        <div className="flex gap-2 *:flex-1 @max-lg/details:order-1 @max-lg/details:w-full @max-lg/details:px-2 @lg/details:*:flex-none">{actions}</div>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="More actions" className="@max-3xl/invoices:size-10" />}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <circle cx="5" cy="12" r="1.75" />
              <circle cx="12" cy="12" r="1.75" />
              <circle cx="19" cy="12" r="1.75" />
            </svg>
          </DropdownMenuTrigger>
          {/* These two open another invoice, which takes the focus itself. */}
          <DropdownMenuContent align="end">
            {/* The menu has to be gone before the browser takes its picture. */}
            {status !== "draft" && <DropdownMenuItem onClick={() => setTimeout(() => window.print(), 200)}>Print or save as PDF</DropdownMenuItem>}
            <DropdownMenuItem onClick={onCopy}>Make a copy</DropdownMenuItem>
            {status === "draft" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={onDelete}>
                  Delete draft
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mx-auto max-w-3xl p-4 @3xl/invoices:p-6">
        {status === "draft" ? (
          <InvoiceForm invoice={invoice} customers={customers} tries={tries} onChange={onChange} />
        ) : (
          <>
            <InvoicePaper invoice={invoice} isNewlyPaid={isNewlyPaid} />
            <h3 className="mt-8 px-1 text-base font-semibold">What happened</h3>
            <ul className="mt-3 space-y-2.5 px-1 pb-4 text-sm">
              {history(invoice, today).map(({ text, day: date, color }, index) => (
                <li key={index} className="flex items-baseline gap-3">
                  <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${color}`} />
                  <span className="w-14 shrink-0 text-muted-foreground tabular-nums">{day(date)}</span>
                  <span className="min-w-0 wrap-anywhere">{text}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {status !== "draft" && (
        <RemindDialog
          invoice={invoice}
          open={isReminding}
          onOpenChange={setIsReminding}
          finalFocus={remind}
          onSend={onRemind}
        />
      )}
    </div>
  );
}

/** The newest first. */
function history({ sent, paid, due, reminders, customer }: Invoice, today: string) {
  const steps = [
    ...(sent ? [{ text: `Sent to ${customer.email}`, day: sent, color: "bg-primary" }] : []),
    ...(due < today && !(paid && paid <= due) ? [{ text: "Due", day: due, color: "bg-destructive" }] : []),
    ...reminders.map((date) => ({ text: "Reminder sent", day: date, color: "bg-chart-2" })),
    ...(paid ? [{ text: "Paid", day: paid, color: "bg-chart-4" }] : []),
  ];
  // Things on the same day stay in this order.
  return steps.toSorted((a, b) => a.day.localeCompare(b.day)).toReversed();
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
