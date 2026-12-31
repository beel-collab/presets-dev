"use client";

import { type KeyboardEvent, type ReactNode, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { moneyWriter } from "@/components/presets/billing-money";
import { SearchField } from "@/components/presets/search-field";
import { Sparkline } from "@/components/presets/sparkline";
import { type Account, type Company, currency, gainOf, locale, type Order } from "@/components/presets/trading-math";
import { cn } from "@/lib/utils";

export const money = moneyWriter(locale, currency);
const signed = moneyWriter(locale, currency, { signDisplay: "exceptZero" });
const percent = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
const count = new Intl.NumberFormat(locale).format;

export type Quotes = Record<string, { price: number; before: number }>;

/** A change in green or red. The arrow, the sign and the word say the same without color. */
export function Change({ amount, share, className }: { amount?: number; share?: number; className?: string }) {
  const way = Math.sign(amount ?? share ?? 0);
  return (
    <span className={cn("inline-flex items-center gap-1 font-medium whitespace-nowrap tabular-nums", way > 0 ? "text-success" : way < 0 && "text-destructive", className)}>
      {way !== 0 && (
        <svg viewBox="0 0 12 12" className={cn("size-2.5 shrink-0", way < 0 && "rotate-180")} fill="currentColor" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 2 11 10H1Z" />
        </svg>
      )}
      <span className="sr-only">{way > 0 ? "up" : way < 0 ? "down" : "no change"}</span>
      {amount !== undefined && signed(amount)}
      {share !== undefined && <span>{amount === undefined ? percent(Math.abs(share)) : `(${percent(Math.abs(share))})`}</span>}
    </span>
  );
}

function moveInList(event: KeyboardEvent<HTMLElement>, onMove?: (symbol: string) => void) {
  const rows = [...event.currentTarget.querySelectorAll<HTMLElement>("[data-company]")];
  const at = rows.indexOf(event.target as HTMLElement);
  const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[event.key];
  if (at < 0 || next === undefined) return;
  event.preventDefault();
  rows[next]?.focus();
  if (rows[next]) onMove?.(rows[next].dataset.company ?? "");
}

export interface WatchListProps {
  companies: Company[];
  watched: string[];
  quotes: Quotes;
  open?: string;
  onOpen: (symbol: string) => void;
  /** The arrow keys show the next one right away, when there is room for it. */
  onMove: (symbol: string) => void;
}

/** The companies people follow. The search looks through all others too. */
export function WatchList({ companies, watched, quotes, open, onOpen, onMove }: WatchListProps) {
  const [query, setQuery] = useState("");
  const words = query.toLowerCase().trim();
  const mine = watched.flatMap((symbol) => companies.find((one) => one.symbol === symbol) ?? []);
  const found = words ? companies.filter(({ symbol, name }) => `${symbol} ${name}`.toLowerCase().includes(words)) : mine;

  return (
    <section aria-label="Watch list">
      <div className="sticky top-12 z-10 bg-background px-3 py-2.5 @3xl/trading:top-0">
        <SearchField aria-label="Search companies" placeholder="Search all companies" value={query} onValueChange={setQuery} />
      </div>
      <ul className="px-1.5 pb-2" onKeyDown={(event) => moveInList(event, onMove)}>
        {found.map(({ symbol, name, minutes }) => {
          const { price, before } = quotes[symbol];
          return (
            <li key={symbol}>
              <button
                type="button"
                data-company={symbol}
                aria-current={symbol === open || undefined}
                onClick={() => onOpen(symbol)}
                className="grid w-full cursor-pointer grid-cols-[1.75rem_minmax(0,1fr)_3.5rem_minmax(4rem,auto)] items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-left text-xs leading-4.5 @3xl/trading:grid-cols-[1.75rem_minmax(0,1fr)_2.5rem_minmax(4rem,auto)] outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2 @3xl/trading:aria-[current=true]:bg-accent"
              >
                <Avatar name={name} size="sm" aria-hidden="true" className="rounded-md" />
                <span className="min-w-0">
                  <span className="block font-medium">{symbol}</span>
                  <span className="block truncate text-xs leading-4.5 text-muted-foreground">{name}</span>
                </span>
                {/* Gray, because the number beside it already says up or down in color. */}
                <Sparkline values={minutes.slice(-40).map((moment) => moment.price)} className="h-6 w-full text-muted-foreground" />
                <span className="text-right">
                  <span className="block tabular-nums">{money(price)}</span>
                  <Change share={before ? price / before - 1 : 0} className="text-xs leading-4.5" />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {!found.length && <p className="px-4 py-6 text-sm text-muted-foreground">{words ? `No company here is called “${query.trim()}”.` : "Search for a company and press Follow to keep it here."}</p>}
      <p role="status" className="sr-only">
        {words && `${found.length} found`}
      </p>
    </section>
  );
}

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} tabIndex={-1} className="px-3 text-sm font-semibold outline-none">
      {children}
    </h2>
  );
}

/** What people own, and how far it is from what they paid. */
export function Positions({ account, companies, quotes, onOpen }: { account: Account; companies: Company[]; quotes: Quotes; onOpen: (symbol: string) => void }) {
  const rows = account.positions.map((position) => ({ position, name: companies.find(({ symbol }) => symbol === position.symbol)?.name, ...gainOf(position, quotes[position.symbol].price) }));
  const columns = "@2xl/desk:grid-cols-[minmax(0,1fr)_3.5rem_4.75rem_4.75rem_5.5rem_10rem] @2xl/desk:gap-x-3";

  return (
    <section aria-labelledby="positions">
      <Heading id="positions">Yours</Heading>
      {rows.length === 0 ? (
        <p className="px-3 pt-2 text-sm text-muted-foreground">You own nothing yet. What you buy shows up here.</p>
      ) : (
        <>
          <p aria-hidden="true" className={cn("mt-2 hidden px-3 pb-1 text-xs text-muted-foreground @2xl/desk:grid *:not-first:text-right", columns)}>
            {["Company", "Shares", "Paid each", "Price now", "Worth", "Since you bought"].map((name) => (
              <span key={name}>{name}</span>
            ))}
          </p>
          <ul className="@max-2xl/desk:mt-1" onKeyDown={(event) => moveInList(event)}>
            {rows.map(({ position: { symbol, shares, cost }, name, value, gain, share }) => (
              <li key={symbol}>
                <button
                  type="button"
                  data-company={symbol}
                  onClick={() => onOpen(symbol)}
                  className={cn("grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg px-3 py-2 text-left text-xs leading-5 outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-2", columns)}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {name ?? symbol} {name && <span className="font-normal text-muted-foreground @max-2xl/desk:hidden">{symbol}</span>}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground tabular-nums @2xl/desk:hidden">
                      {count(shares)} {shares === 1 ? "share" : "shares"}, paid {money(Math.round(cost / shares))} each
                    </span>
                  </span>
                  {[
                    { name: "shares", value: count(shares) },
                    { name: "paid each", value: money(Math.round(cost / shares)) },
                    { name: "price now", value: money(quotes[symbol].price) },
                  ].map((cell) => (
                    <span key={cell.name} className="text-right tabular-nums @max-2xl/desk:hidden">
                      <span className="sr-only">{cell.name}</span> {cell.value}
                    </span>
                  ))}
                  <span className="text-right font-medium tabular-nums @max-2xl/desk:col-start-2 @max-2xl/desk:row-start-1">
                    <span className="sr-only">worth</span> {money(value)}
                  </span>
                  <Change amount={gain} share={share} className="justify-end text-xs @max-2xl/desk:col-span-2 @max-2xl/desk:justify-start" />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

/** Such as "Buy 10 ALDR at $62.00 or less". */
export function describeOrder({ side, shares, symbol, limit }: Omit<Order, "id">, name = symbol) {
  const what = `${side === "buy" ? "Buy" : "Sell"} ${count(shares)} ${name}`;
  return limit === undefined ? what : `${what} at ${money(limit)} or ${side === "buy" ? "less" : "more"}`;
}

interface OrdersProps {
  orders: Order[];
  quotes: Quotes;
  canceling: string[];
  onCancel: (order: Order) => void;
  onOpen: (symbol: string) => void;
}

/** Orders that wait for their price, and how far away it is. */
export function Orders({ orders, quotes, canceling, onCancel, onOpen }: OrdersProps) {
  return (
    <section aria-labelledby="orders">
      <Heading id="orders">Waiting orders</Heading>
      {orders.length === 0 ? (
        <p className="px-3 pt-2 text-sm text-muted-foreground">No order is waiting for its price.</p>
      ) : (
        <ul className="mt-1">
          {orders.map((order) => {
            const { price } = quotes[order.symbol];
            const isBusy = canceling.includes(order.id);
            return (
              <li key={order.id} data-order={order.id} className="flex items-center gap-3 px-3 py-1.5 text-xs leading-4.5">
                <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-md bg-secondary text-secondary-foreground">
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d={order.side === "buy" ? "M12 5v14M5 12h14" : "M5 12h14"} />
                  </svg>
                </span>
                <button type="button" onClick={() => onOpen(order.symbol)} className="min-w-0 flex-1 cursor-pointer rounded-sm text-left outline-ring focus-visible:outline-2 focus-visible:outline-offset-2">
                  <span className="block font-medium tabular-nums">{describeOrder(order)}</span>
                  <span className="block text-xs leading-4.5 text-muted-foreground tabular-nums">
                    Now {money(price)}, it has to {order.side === "buy" ? "fall" : "rise"} {percent(Math.abs((order.limit ?? price) / price - 1))}
                  </span>
                </button>
                <Button variant="secondary" size="sm" disabled={isBusy} focusableWhenDisabled aria-label={`Cancel: ${describeOrder(order)}`} onClick={() => onCancel(order)}>
                  {isBusy ? "Canceling" : "Cancel"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
