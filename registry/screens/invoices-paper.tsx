"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { currency, locale, useBusiness } from "@/components/presets/invoices-business";
import { addUp, type Invoice, lineTotal } from "@/components/presets/invoices-sums";

export const money = moneyWriter(locale, currency);
const day = dayWriter(locale, { month: "short", day: "numeric", year: "numeric" });
const shortDay = dayWriter(locale, { month: "short", day: "numeric" });
const count = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format;
export const percent = (rate: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(rate / 10_000);

// Printing, or saving as PDF, gives only the paper, in black on white.
const css = `
@media print {
  @page { margin: 16mm; }
  body :not(:has([data-paper]), [data-paper], [data-paper] *) { display: none !important; }
  /* The panes scroll on the screen. On paper they would cut off a long invoice. */
  :has([data-paper]) { display: block !important; container-type: normal !important; min-height: 0 !important; height: auto !important; max-width: none !important; padding: 0 !important; overflow: visible !important; }
  [data-paper], [data-paper] * { color: #000 !important; border-color: #bbb !important; }
  [data-paper] { border: 0 !important; box-shadow: none !important; background: #fff !important; }
  [data-paper] > div { min-height: 0 !important; padding: 0 !important; }
}
`;

/** The columns of a line. The form uses the same ones, so nothing moves when a draft is sent. */
export const lineGrid = "@lg/paper:grid-cols-[minmax(0,1fr)_4.5rem_7rem_7rem]";

export interface PaperProps {
  /** Such as "PR-1043". */
  number: string;
  customer: ReactNode;
  dates: ReactNode;
  lines: ReactNode;
  /** The tax rate, or the field to change it. */
  tax: ReactNode;
  note?: ReactNode;
  invoice: Invoice;
  children?: ReactNode;
}

/** The sheet that the customer gets. The finished invoice and the form fill in the same places. */
export function Paper({ number, customer, dates, lines, tax, note, invoice, children }: PaperProps) {
  const { goods, tax: taxAmount, total } = addUp(invoice);
  const { business } = useBusiness();
  return (
    <div data-paper className="@container/paper relative rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm @lg/details:text-sm">
      <style href="presets-invoices-paper" precedence="default">
        {css}
      </style>
      <div className="flex flex-col gap-8 p-5 @lg/paper:min-h-[clamp(46rem,100dvh-21rem,63rem)] @lg/paper:gap-10 @lg/paper:p-10">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3 text-lg font-semibold tracking-tight">
            {business.logo && (
              <span aria-hidden="true" className="size-10 shrink-0 *:size-full">
                {business.logo}
              </span>
            )}
            <span className={business.logo ? "sr-only" : "wrap-anywhere"}>{business.name}</span>
          </div>
          <p className="shrink-0 text-right">
            <span className="block text-muted-foreground">Invoice</span>
            <span className="font-medium tabular-nums">{number}</span>
          </p>
        </div>

        <div className="grid gap-6 @lg/paper:grid-cols-[minmax(0,1fr)_15rem] @lg/paper:gap-10">
          {customer}
          {dates}
        </div>

        <div>
          <div aria-hidden="true" className={`-mx-3 hidden gap-3 rounded-md bg-muted px-3 py-2 text-xs font-medium text-muted-foreground @lg/paper:grid ${lineGrid}`}>
            <span>What</span>
            <span className="text-right">Quantity</span>
            <span className="text-right">Price</span>
            <span className="text-right">Amount</span>
          </div>
          {lines}
          <dl className="mt-4 ml-auto grid w-full max-w-72 grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 tabular-nums">
            <dt className="text-muted-foreground">Goods</dt>
            <dd className="text-right">{money(goods)}</dd>
            <dt className="text-muted-foreground">{tax}</dt>
            <dd className="text-right">{money(taxAmount)}</dd>
            <div aria-hidden="true" className="col-span-2 mt-1 border-t" />
            <dt className="text-base font-semibold">Total</dt>
            <dd className="text-end text-xl font-semibold tracking-tight">
              <AnimatedCounter value={total / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} className="print:hidden" />
              <span aria-hidden="true" className="hidden print:inline">
                {money(total)}
              </span>
            </dd>
          </dl>
        </div>

        <div className="mt-auto flex flex-col gap-6">
          {note}
          <div className="grid gap-4 border-t pt-5 text-xs text-muted-foreground @lg/paper:grid-cols-[minmax(0,1fr)_15rem] @lg/paper:gap-10">
            <p className="text-pretty">
              {business.pay}. Please write {number === "Draft" ? "the number of the invoice" : number} with it.
            </p>
            <p className="whitespace-pre-line">
              {business.address}
              {"\n"}
              {business.email}
            </p>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}

/** An invoice that was sent. Nobody can change it anymore. */
export function InvoicePaper({ invoice, isNewlyPaid }: { invoice: Invoice; /** People pressed the button just now, so the stamp comes down. */ isNewlyPaid: boolean }) {
  const { customer, lines, note, number, sent, due, paid, taxRate } = invoice;
  const { business } = useBusiness();
  return (
    <Paper
      invoice={invoice}
      number={`${business.prefix}${number}`}
      tax={`Tax, ${percent(taxRate)}`}
      customer={
        <div>
          <p className="mb-1 text-muted-foreground">For</p>
          <p className="font-medium wrap-anywhere">{customer.name}</p>
          <p className="wrap-anywhere whitespace-pre-line text-muted-foreground">
            {[customer.address, customer.email].filter(Boolean).join("\n")}
          </p>
        </div>
      }
      dates={
        <dl className="grid grid-cols-[1fr_auto] content-start gap-x-4 gap-y-1.5">
          <dt className="col-span-2 text-muted-foreground @lg/paper:text-end">{paid ? "Amount paid" : "Amount due"}</dt>
          <dd className="col-span-2 mb-3 text-4xl leading-none font-semibold tracking-tight tabular-nums @lg/paper:text-end">{money(addUp(invoice).total)}</dd>
          <dt className="text-muted-foreground">Sent</dt>
          <dd className="text-right">{sent && day(sent)}</dd>
          <dt className="text-muted-foreground">To pay by</dt>
          <dd className="text-right font-medium">{day(due)}</dd>
        </dl>
      }
      lines={
        <ul className="divide-y border-b @max-lg/paper:border-t">
          {lines.map((line) => (
            <li key={line.id} className={`grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-0.5 py-2.5 tabular-nums ${lineGrid}`}>
              <span className="wrap-anywhere">{line.text}</span>
              <span className="text-muted-foreground @max-lg/paper:order-1 @lg/paper:text-right">
                {count(line.quantity ?? 0)}
                <span className="@lg/paper:hidden"> × {money(line.price ?? 0)}</span>
              </span>
              <span className="text-right text-muted-foreground @max-lg/paper:hidden">{money(line.price ?? 0)}</span>
              <span className="text-right">{money(lineTotal(line))}</span>
            </li>
          ))}
        </ul>
      }
      note={note && <p className="max-w-prose text-pretty wrap-anywhere whitespace-pre-line">{note}</p>}
    >
      {paid && <Stamp day={shortDay(paid)} isNew={isNewlyPaid} />}
    </Paper>
  );
}

function Stamp({ day: paidDay, isNew }: { day: string; isNew: boolean }) {
  const stamp = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!isNew || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // It comes down fast, hits the paper, and settles.
    const animation = stamp.current?.animate(
      [
        { opacity: 0, transform: "rotate(6deg) scale(1.7)", easing: "cubic-bezier(0.5, 0, 0.9, 0.4)" },
        { opacity: 1, transform: "rotate(-1deg) scale(0.95)", offset: 0.55, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320 },
    );
    return () => animation?.cancel();
  }, [isNew]);

  return (
    <div
      ref={stamp}
      className="pointer-events-none absolute top-16 right-5 rotate-[-8deg] rounded-lg border-[2.5px] border-success bg-card/80 px-3 py-1 text-center leading-tight text-success @lg/paper:top-28 @lg/paper:right-1/2 @lg/paper:translate-x-1/2 @lg/paper:px-4 @lg/paper:py-1.5"
    >
      <span className="block text-lg font-bold tracking-wide @lg/paper:text-2xl">Paid</span>
      <span className="block text-xs font-medium tabular-nums">{paidDay}</span>
    </div>
  );
}
