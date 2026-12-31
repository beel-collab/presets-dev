"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { addDays } from "@/components/presets/calendar-dates";
import { EmptyState } from "@/components/presets/empty-state";
import { InvoiceDetails } from "@/components/presets/invoices-details";
import { InvoicesList, nameOf, numberOf } from "@/components/presets/invoices-list";
import { type Business, BusinessContext, useBusiness } from "@/components/presets/invoices-business";
import { type SaveInvoice, useInvoices } from "@/components/presets/invoices-state";
import { type Customer, type Invoice, isBlank, statusOf, withoutBlankLines } from "@/components/presets/invoices-sums";
import { Skeleton, SkeletonText } from "@/components/presets/skeleton";
import { toast } from "@/components/presets/toast";
import { TopBar, type TopBarFrame } from "@/components/presets/top-bar";
import { cn } from "@/lib/utils";

export interface InvoicesProps extends Omit<TopBarFrame, "company" | "logo"> {
  /** Who sends the invoices: the name, the address, how to pay, and the tax for new ones. */
  business: Business;
  /** The day of today where the business is, such as "2026-12-21". */
  today: string;
  /** Leave it out while you load. The invoices are read once, when they are there. */
  invoices?: Invoice[];
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Saves one invoice. Without an invoice, the draft was deleted. Throw an error when it fails. */
  onSave: SaveInvoice;
  /** Sends the email with the invoice. Until this is done, it stays a draft. Throw an error when nothing went out. */
  onSend: (invoice: Invoice) => Promise<unknown>;
  /** Sends the email that people wrote to customer.email. Throw an error when it did not go out. */
  onRemind: (invoice: Invoice, message: string) => Promise<unknown>;
}

/** Write, send and follow invoices: the list on the left, and the paper the customer gets beside it. */
export function Invoices(props: InvoicesProps) {
  return (
    <TopBar current={props.current} company={props.business.name} logo={props.business.logo} pages={props.pages} user={props.user} accountLinks={props.accountLinks} search={props.search} onSignOut={props.onSignOut}>
      <div className="@container/invoices">
        {props.loading || (!props.invoices && !props.onRetry) ? (
          <Loading />
        ) : props.onRetry ? (
          <div className="grid min-h-[70dvh] place-items-center">
            <EmptyState kind="error" as="h1" title="The invoices did not load" description="Check your connection and try again." action={<Button onClick={props.onRetry}>Try again</Button>} />
          </div>
        ) : (
          <BusinessContext value={{ business: props.business, today: props.today }}>
            <Desk {...props} invoices={props.invoices ?? []} />
          </BusinessContext>
        )}
      </div>
    </TopBar>
  );
}

// Two panes that scroll on their own, as high as the window without the bar on top.
const panes = "@3xl/invoices:grid @3xl/invoices:h-[calc(100dvh-3.5rem)] @3xl/invoices:grid-cols-[18rem_minmax(0,1fr)] @5xl/invoices:grid-cols-[23rem_minmax(0,1fr)]";
const pane = "@3xl/invoices:min-h-0 @3xl/invoices:overflow-y-auto @3xl/invoices:[scrollbar-width:thin]";

function Desk({ invoices: first, onSave, onSend, onRemind }: InvoicesProps & { invoices: Invoice[] }) {
  const { business, today } = useBusiness();
  const { invoices, add, change, remove } = useInvoices(first, onSave);
  const [selected, setSelected] = useState(() => mostUrgent(first, today)?.id);
  /** With little room, the list and the invoice take turns. */
  const [isOpen, setIsOpen] = useState(false);
  const [newlyPaid, setNewlyPaid] = useState<string>();
  const [isSending, setIsSending] = useState(false);
  const page = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const goTo = useRef<string>(undefined);
  const invoice = invoices.find(({ id }) => id === selected);

  // What had the focus may be gone or hidden after a change. This is where the keyboard goes on.
  useEffect(() => {
    if (!goTo.current) return;
    // The row can be missing while people search. Then the open invoice gets the focus.
    (page.current?.querySelector<HTMLElement>(goTo.current) ?? page.current?.querySelector<HTMLElement>("[data-title]"))?.focus();
    goTo.current = undefined;
  });

  const rowOf = (id: string) => `[data-invoice="${id}"]`;

  function show(id: string) {
    // A new invoice that nobody wrote in goes away again.
    if (invoice && invoice.id !== id && isBlank(invoice)) remove(invoice.id);
    if (id !== selected) details.current?.scrollTo({ top: 0 });
    setSelected(id);
    setNewlyPaid(undefined);
  }

  function open(id: string) {
    // With both panes in view, the focus stays in the list.
    if (!details.current?.offsetWidth) goTo.current = "[data-title]";
    show(id);
    setIsOpen(true);
  }

  function close() {
    goTo.current = selected ? rowOf(selected) : "[data-new]";
    if (invoice && isBlank(invoice)) {
      remove(invoice.id);
      setSelected(mostUrgent(invoices, today)?.id);
      goTo.current = "[data-new]";
    }
    setIsOpen(false);
  }

  function start(from?: Invoice) {
    const blank = invoices.find(isBlank);
    if (blank && !from) {
      goTo.current = "[data-customer]";
      setSelected(blank.id);
    } else {
      const lines = from?.lines ?? [{ id: "", text: "", quantity: 1, price: null }];
      const draft: Invoice = {
        // Your server can give it another id later. Then map one to the other in onSave.
        id: crypto.randomUUID(),
        customer: from?.customer ?? { name: "", email: "", address: "" },
        lines: lines.map((line) => ({ ...line, id: crypto.randomUUID() })),
        taxRate: from?.taxRate ?? business.taxRate,
        due: addDays(today, business.daysToPay),
        reminders: [],
        note: from?.note ?? "",
      };
      add(draft);
      show(draft.id);
      goTo.current = from ? "[data-title]" : "[data-customer]";
    }
    setIsOpen(true);
  }

  async function send(draft: Invoice) {
    // One at a time, so two invoices never get the same number.
    if (isSending) return;
    // Better: let your server give the number, so two people can never use the same one.
    const number = Math.max(1000, ...invoices.map((one) => one.number ?? 0)) + 1;
    const ready = { ...draft, number, sent: today, lines: withoutBlankLines(draft.lines) };
    setIsSending(true);
    try {
      await onSend(ready);
      // The focus goes on at the title, unless people went somewhere else.
      if (details.current?.contains(document.activeElement)) goTo.current = "[data-title]";
      // What the customer got is what counts, also when people typed on in the meantime.
      change(draft.id, ready);
      toast(`${numberOf(ready, business.prefix)} sent to ${ready.customer.email}`, {
        type: "success",
        action: { label: "Undo", onClick: () => goBack(draft.id, { number: undefined, sent: undefined }) },
      });
    } catch {
      toast(`The invoice for ${nameOf(draft)} was not sent`, { description: "It is still a draft. Check your connection and try again.", type: "error" });
    }
    setIsSending(false);
  }

  function setPaid(one: Invoice, isPaid: boolean) {
    setNewlyPaid(isPaid ? one.id : undefined);
    change(one.id, { paid: isPaid ? today : undefined });
    toast(`${numberOf(one, business.prefix)} marked as ${isPaid ? "paid" : "not paid"}`, {
      action: { label: "Undo", onClick: () => goBack(one.id, { paid: one.paid }) },
    });
  }

  async function remind(one: Invoice, message: string) {
    await onRemind(one, message);
    change(one.id, (now) => ({ reminders: [...now.reminders, today] }));
    toast(`Reminder sent to ${one.customer.email}`, {
      type: "success",
      action: { label: "Undo", onClick: () => goBack(one.id, (now) => ({ reminders: now.reminders.slice(0, -1) })) },
    });
  }

  /** Undo changes back only its own part, shows the invoice, and gives the focus to its row or its title. */
  function goBack(id: string, part: Partial<Invoice> | ((invoice: Invoice) => Partial<Invoice>)) {
    change(id, part);
    setNewlyPaid(undefined);
    setSelected(id);
    goTo.current = details.current?.offsetWidth && !page.current?.querySelector<HTMLElement>("[data-new]")?.offsetWidth ? "[data-title]" : rowOf(id);
  }

  function removeDraft(draft: Invoice) {
    const rest = invoices.filter(({ id }) => id !== draft.id);
    const next = rest.findLast((one) => statusOf(one, today) === "draft") ?? mostUrgent(rest, today);
    remove(draft.id);
    setSelected(next?.id);
    setIsOpen(false);
    goTo.current = next ? rowOf(next.id) : "[data-new]";
    if (isBlank(draft)) return;
    toast(`Draft for ${nameOf(draft)} deleted`, {
      action: {
        label: "Undo",
        onClick: () => {
          add(draft);
          setSelected(draft.id);
          goTo.current = rowOf(draft.id);
        },
      },
    });
  }

  if (invoices.length === 0) {
    return (
      <div ref={page} className="grid min-h-[70dvh] place-items-center">
        <EmptyState as="h1" title="No invoices yet" description="Write the first one. You see it the way your customer does." action={<Button data-new onClick={() => start()}>New invoice</Button>} />
      </div>
    );
  }

  return (
    <div ref={page} className={panes}>
      <InvoicesList
        invoices={invoices}
        selected={selected}
        onOpen={open}
        onMove={(id) => details.current?.offsetWidth && show(id)}
        onNew={() => start()}
        className={cn(pane, "@3xl/invoices:border-r", isOpen && "@max-3xl/invoices:hidden")}
      />
      <section ref={details} aria-label="Invoice" className={cn(pane, "bg-muted dark:bg-background", !isOpen && "@max-3xl/invoices:hidden")}>
        {invoice && (
          <InvoiceDetails
            key={invoice.id}
            invoice={invoice}
            customers={customersOf(invoices, invoice.id)}
            isNewlyPaid={newlyPaid === invoice.id}
            isSending={isSending}
            onBack={close}
            onChange={(part) => change(invoice.id, part)}
            onSend={() => void send(invoice)}
            onPaid={(isPaid) => setPaid(invoice, isPaid)}
            onRemind={(message) => remind(invoice, message)}
            onCopy={() => start(invoice)}
            onDelete={() => removeDraft(invoice)}
          />
        )}
      </section>
    </div>
  );
}

/** The one that is late the longest, or else the newest. */
function mostUrgent(invoices: Invoice[], today: string) {
  const late = invoices.filter((one) => statusOf(one, today) === "late").toSorted((a, b) => a.due.localeCompare(b.due));
  return late[0] ?? invoices.at(0);
}

/** One entry for each name, with the address from the newest invoice. */
function customersOf(invoices: Invoice[], except: string): Customer[] {
  const all = new Map<string, Customer>();
  for (const { id, customer, sent } of invoices.toSorted((a, b) => (a.number ?? Infinity) - (b.number ?? Infinity))) {
    if (id !== except && sent) all.set(customer.name, customer);
  }
  return [...all.values()].toSorted((a, b) => a.name.localeCompare(b.name));
}

function Loading() {
  return (
    <div aria-busy="true" className={panes}>
      <h1 className="sr-only">Invoices</h1>
      <p role="status" className="sr-only">
        Loading the invoices
      </p>
      <div className="p-4 @3xl/invoices:border-r">
        <Skeleton className="mt-2 h-5 w-24" />
        <Skeleton className="mt-10 h-8 w-44" />
        <Skeleton className="mt-5 h-8" />
        <div className="mt-8 space-y-6">
          {Array.from({ length: 7 }, (_, index) => (
            <SkeletonText key={index} lines={2} className="text-sm" />
          ))}
        </div>
      </div>
      <div className="bg-muted p-6 dark:bg-background @max-3xl/invoices:hidden">
        <Skeleton className="mx-auto h-full max-w-3xl rounded-xl" />
      </div>
    </div>
  );
}
