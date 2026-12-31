"use client";

import { type KeyboardEvent, useLayoutEffect, useRef, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, sum, unitOf } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { currency, locale, useBusiness } from "@/components/presets/invoices-business";
import { addUp, daysBetween, type Invoice, type Status, statusOf } from "@/components/presets/invoices-sums";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

const money = moneyWriter(locale, currency);
const day = dayWriter(locale, { month: "short", day: "numeric" });
const words = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
const days = new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" });

const groups: { status: Status; name: string }[] = [
  { status: "late", name: "Late" },
  { status: "draft", name: "Drafts" },
  { status: "waiting", name: "Waiting" },
  { status: "paid", name: "Paid" },
];
const looks = { late: "destructive", draft: "secondary", waiting: "blue", paid: "green" } as const;
/** How many paid invoices show before people ask for more. */
const shortList = 5;

/** `prefix` goes before the number, such as "PR-". */
export const numberOf = ({ number }: Pick<Invoice, "number">, prefix: string) => (number === undefined ? "Draft" : `${prefix}${number}`);
export const nameOf = ({ customer }: Invoice) => customer.name.trim() || "New customer";

/** Such as "12 days late", "Due in 7 days" or "Paid Dec 12". */
export function describe(invoice: Invoice, today: string) {
  const status = statusOf(invoice, today);
  if (status === "late") return `${days.format(daysBetween(invoice.due, today))} late`;
  if (status === "waiting") return `Due ${words.format(daysBetween(today, invoice.due), "day")}`;
  return status === "paid" && invoice.paid ? `Paid ${day(invoice.paid)}` : "Not sent";
}

/** The state of an invoice in a colored label. The words say it too. */
export function StatusBadge({ invoice }: { invoice: Invoice }) {
  const { today } = useBusiness();
  const status = statusOf(invoice, today);
  return (
    <Badge variant={looks[status]}>
      {status === "late" && <LateMark />}
      {describe(invoice, today)}
    </Badge>
  );
}

function order(status: Status, list: Invoice[]) {
  // The ones that need people most come first. Paid ones start with the newest.
  if (status === "paid") return list.toSorted((a, b) => (b.paid ?? "").localeCompare(a.paid ?? "") || (b.number ?? 0) - (a.number ?? 0));
  if (status === "draft") return list.toReversed();
  return list.toSorted((a, b) => a.due.localeCompare(b.due) || (a.number ?? 0) - (b.number ?? 0));
}

export interface InvoicesListProps {
  invoices: Invoice[];
  /** The one that shows beside the list. */
  selected?: string;
  onOpen: (id: string) => void;
  /** The arrow keys went to a row. */
  onMove: (id: string) => void;
  onNew: () => void;
  className?: string;
}

export function InvoicesList({ invoices, selected, onOpen, onMove, onNew, className }: InvoicesListProps) {
  const { business, today } = useBusiness();
  const [search, setSearch] = useState("");
  const [showsAll, setShowsAll] = useState(false);
  const [tabStop, setTabStop] = useState<string>();
  const box = useRef<HTMLDivElement>(null);

  const parts = search.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = groups.map(({ status, name }) => {
    const all = order(status, invoices.filter((invoice) => statusOf(invoice, today) === status));
    const found = all.filter((invoice) => {
      const text = `${name} ${numberOf(invoice, business.prefix)} ${nameOf(invoice)} ${invoice.customer.email} ${money(addUp(invoice).total)}`.toLowerCase();
      return parts.every((part) => text.includes(part));
    });
    const isShort = status === "paid" && !showsAll && parts.length === 0;
    return { status, name, found, list: isShort ? found.slice(0, shortList) : found };
  });
  const rows = shown.flatMap(({ list }) => list);
  const stop = [tabStop, selected].find((id) => rows.some((row) => row.id === id)) ?? rows[0]?.id;

  const owed = (status: Status) => sum(invoices.filter((invoice) => statusOf(invoice, today) === status).map((invoice) => addUp(invoice).total));
  const [late, waiting] = [owed("late"), owed("waiting")];

  useRowMotion(box, rows.map(({ id }) => id).join(), search);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const all = [...(box.current?.querySelectorAll<HTMLElement>("[data-invoice]") ?? [])];
    const at = all.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: all[at + 1], ArrowUp: all[at - 1], Home: all[0], End: all.at(-1) }[event.key];
    if (at < 0 || !next) return;
    event.preventDefault();
    next.focus();
    if (next.dataset.invoice) onMove(next.dataset.invoice);
  }

  return (
    <div className={className}>
      <div className="px-4 pt-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-xl font-semibold tracking-tight">Invoices</h1>
          {/* Beside an open invoice it is quiet, because the button there counts more. */}
          <Button size="sm" onClick={onNew} data-new className={cn(selected && "@3xl/invoices:bg-secondary @3xl/invoices:text-secondary-foreground @3xl/invoices:hover:not-data-disabled:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))]")}>
            New invoice
          </Button>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">Owed to you</p>
        <p className="mt-0.5 text-3xl font-semibold tracking-tight">
          <AnimatedCounter value={(late + waiting) / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} />
        </p>
        {/* The red part is late. The text below says the same. */}
        <div aria-hidden="true" className="relative mt-3 h-2 overflow-hidden rounded-full bg-chart-1">
          <div
            className="absolute inset-0 origin-left border-r-2 border-background bg-destructive transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{ transform: `scaleX(${late + waiting ? late / (late + waiting) : 0})` }}
          />
        </div>
        <p className="mt-2 flex justify-between gap-3 text-sm text-muted-foreground">
          {/* The dots have the colors of the bar. */}
          <span className="flex flex-wrap items-center gap-x-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-destructive" />
            <span className="font-medium text-foreground tabular-nums">{money(late)}</span> late
          </span>
          <span className="flex flex-wrap items-center gap-x-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-chart-1" />
            <span className="font-medium text-foreground tabular-nums">{money(waiting)}</span> not due yet
          </span>
        </p>
        <SearchField
          aria-label="Search invoices"
          placeholder="Name, number or amount"
          value={search}
          onValueChange={setSearch}
          onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "Enter") return;
            event.preventDefault();
            box.current?.querySelector<HTMLElement>("[data-invoice]")?.focus();
          }}
          className="mt-4"
        />
      </div>

      <div ref={box} onKeyDown={onKeyDown} className="relative pb-4">
        {shown
          .filter(({ found }) => found.length > 0)
          .map(({ status, name, found, list }) => (
            <section key={status} aria-labelledby={`invoices-${status}`}>
              <h2 id={`invoices-${status}`} className="sticky top-14 z-10 flex items-baseline justify-between gap-3 bg-background px-4 pt-4 pb-1.5 text-xs text-muted-foreground @3xl/invoices:top-0">
                <span className="text-sm font-semibold text-foreground">
                  {name} <span className="ml-1 font-normal text-muted-foreground tabular-nums">{found.length}</span>
                </span>
                <span className="font-normal tabular-nums">{money(sum(found.map((invoice) => addUp(invoice).total)))}</span>
              </h2>
              <ul className="px-2">
                {list.map((invoice) => (
                  <li key={invoice.id} data-row={invoice.id}>
                    <button
                      type="button"
                      data-invoice={invoice.id}
                      aria-current={invoice.id === selected || undefined}
                      tabIndex={invoice.id === stop ? 0 : -1}
                      onFocus={() => setTabStop(invoice.id)}
                      onClick={() => onOpen(invoice.id)}
                      className={cn(
                        "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 rounded-lg px-2 py-2.5 text-left text-sm outline-ring transition-colors",
                        "scroll-mt-24 scroll-mb-16 hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 @3xl/invoices:scroll-mt-10 @3xl/invoices:scroll-mb-2 @3xl/invoices:aria-[current=true]:bg-secondary",
                      )}
                    >
                      <span className={cn("truncate font-medium", status === "paid" && "font-normal text-muted-foreground")}>{nameOf(invoice)}</span>
                      <span className={cn("text-right tabular-nums", status === "paid" ? "text-muted-foreground" : "font-medium")}>{money(addUp(invoice).total)}</span>
                      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                        {/* Only late ones have a color, so they stand out. */}
                        <span className={cn("flex shrink-0 items-center gap-1 [&_svg]:size-3.5", status === "late" && "font-medium text-destructive")}>
                          {status === "late" && <LateMark />}
                          {describe(invoice, today)}
                        </span>
                        {status === "late" && invoice.reminders.length > 0 && <span className="truncate">reminded {day(invoice.reminders[invoice.reminders.length - 1])}</span>}
                      </span>
                      <span className="text-end text-xs text-muted-foreground tabular-nums">{status !== "draft" && numberOf(invoice, business.prefix)}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {list.length < found.length && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="mx-2 mt-1 px-2 text-muted-foreground"
                  onClick={() => {
                    setShowsAll(true);
                    // This button goes away. The keyboard continues at the last row that was there before.
                    box.current?.querySelector<HTMLElement>(`[data-invoice="${list[list.length - 1].id}"]`)?.focus();
                  }}
                >
                  Show {found.length - list.length} more
                </Button>
              )}
            </section>
          ))}
        <p role="status" className="px-4 text-sm text-pretty text-muted-foreground not-empty:py-8">
          {rows.length === 0 && parts.length > 0 && `Nothing matches “${search.trim()}”.`}
        </p>
      </div>
    </div>
  );
}

function LateMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 7.5V12l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

/** Rows glide to their new place, such as from Late to Paid. While people search, they do not. */
function useRowMotion(box: React.RefObject<HTMLDivElement | null>, ids: string, search: string) {
  const before = useRef<{ search: string; places: Map<string, number> }>(undefined);

  useLayoutEffect(() => {
    const places = new Map<string, number>();
    const rows = [...(box.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    for (const row of rows) places.set(row.dataset.row ?? "", row.offsetTop);
    const last = before.current;
    before.current = { search, places };
    if (!last || last.search !== search || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows) {
      const from = last.places.get(row.dataset.row ?? "");
      const to = places.get(row.dataset.row ?? "") ?? 0;
      const options = { duration: 380, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      if (from === undefined) row.animate({ opacity: [0, 1] }, options);
      else if (from !== to) row.animate({ transform: [`translateY(${from - to}px)`, "none"] }, options);
    }
  }, [box, ids, search]);
}
