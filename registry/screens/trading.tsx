"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { CompanyMark } from "@/components/presets/company-mark";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { type ChartLine, TradingChart } from "@/components/presets/trading-chart";
import { Change, money, Orders, Positions, type Quotes, WatchList } from "@/components/presets/trading-lists";
import { TradingFacts } from "@/components/presets/trading-facts";
import { type Account, type Company, freeCash, gainOf, locale, type Moment, type Order, type Side, toCandles, type TradingServer, valueOf } from "@/components/presets/trading-math";
import { betterPrice, useTrading } from "@/components/presets/trading-state";
import { toast } from "@/components/presets/toast";
import { TradingTicket } from "@/components/presets/trading-ticket";
import { cn } from "@/lib/utils";

const ranges = [
  { id: "day", short: "1D", name: "1 day", since: "today", count: 40 },
  { id: "week", short: "1W", name: "1 week", since: "in 5 days", count: 200 },
  { id: "month", short: "1M", name: "1 month", since: "in 1 month", count: 23 },
  { id: "half", short: "6M", name: "6 months", since: "in 6 months", count: 131 },
  { id: "year", short: "1Y", name: "1 year", since: "in 1 year", count: 261 },
];

const looks = [
  { value: "line", label: "Line", icon: <LookIcon d="m3.5 16.5 5-6 4 3.5 8-8.5" /> },
  { value: "candles", label: "Candles", icon: <LookIcon d="M7.5 3.5V7m0 10v3.5M5 7h5v10H5zM16.5 5.5V9m0 6v3.5M14 9h5v6h-5z" /> },
] as const;

const writeDay = new Intl.DateTimeFormat(locale, { month: "short", day: "numeric", timeZone: "UTC" }).format;
const writeClock = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format;

interface Brand {
  /** The name of your app. Without a logo, it shows in words. */
  company: string;
  /** Your logo, as an svg or an img. */
  logo?: ReactNode;
}

export interface TradingProps extends Brand {
  /** Leave out companies or account while you load. Every symbol in the account has to be in here too. */
  companies?: Company[];
  /** The symbols people follow at the start. */
  watched?: string[];
  /** Saves the symbols people follow. Throw an error when it did not work. Without it, nobody can follow or unfollow. */
  onWatchedChange?: (watched: string[]) => Promise<unknown>;
  /** Money, positions and waiting orders. It is read once, when loading is over. */
  account?: Account;
  /** Newer prices in whole cents, by symbol. Without them, every price is the last one of its company. */
  prices?: Record<string, number>;
  loading?: boolean;
  /** Shows a message with a button to try again. */
  onRetry?: () => void;
  /** Sends and cancels orders. Throw an error when one fails. */
  server: TradingServer;
  /** How many shares a new order starts with. Without it, the field is empty. */
  defaultShares?: number;
  /** What the price chart shows first. Candles need open, high and low in every moment of a company. Without them, there is only the line. */
  defaultLook?: "line" | "candles";
  /** Says on the page that the prices are made up and that nothing is connected to a market. */
  isSample?: boolean;
}

/** A watch list, one price chart, and orders that people check before they go out. */
export function Trading(props: TradingProps) {
  const { company, logo, companies, account, loading, onRetry } = props;
  if (loading || onRetry || !companies?.length || !account) {
    const isLoading = loading || (!onRetry && (!companies || !account));
    return (
      <div className="@container/trading flex min-h-dvh w-full flex-col">
        <Bar company={company} logo={logo} />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {isLoading ? (
            <Loading />
          ) : (
            <div className="grid min-h-[70dvh] place-items-center">
              {onRetry ? (
                <EmptyState kind="error" as="h2" title="The prices did not load" description="Check your connection and try again." action={<Button onClick={onRetry}>Try again</Button>} />
              ) : (
                <EmptyState as="h2" title="Nothing to trade yet" description="Companies show up here as soon as there are prices." />
              )}
            </div>
          )}
        </main>
      </div>
    );
  }
  return <Desk {...props} companies={companies} first={account} />;
}

function Desk({ company: brand, logo, companies, first, watched: firstWatched = [], onWatchedChange, server, prices, defaultShares, defaultLook = "line", isSample }: Omit<TradingProps, "companies" | "account"> & { companies: Company[]; first: Account }) {
  const quotes: Quotes = Object.fromEntries([
    // Something people own can be missing in the companies, such as after it left the market. Then only what they paid is known.
    ...first.orders.map(({ symbol: one, limit = 0 }) => [one, { price: prices?.[one] ?? limit, before: prices?.[one] ?? limit }]),
    ...first.positions.map(({ symbol: one, cost, shares }) => [one, { price: prices?.[one] ?? Math.round(cost / shares), before: prices?.[one] ?? Math.round(cost / shares) }]),
    ...companies.map((one) => [one.symbol, { price: prices?.[one.symbol] ?? one.minutes.at(-1)?.price ?? one.days.at(-1)?.price ?? 0, before: one.days.at(-2)?.price ?? 0 }]),
  ]);
  const { account, canceling, ticketOf, change, reset, send, cancel } = useTrading(first, server, (symbol) => quotes[symbol].price, defaultShares);
  const [watched, setWatched] = useState(firstWatched);
  const [symbol, setSymbol] = useState(firstWatched[0] ?? companies[0].symbol);
  /** With little room, the lists and the company take turns. */
  const [isOpen, setIsOpen] = useState(false);
  const [rangeId, setRangeId] = useState("day");
  const [look, setLook] = useState(defaultLook);
  const [drawer, setDrawer] = useState<{ isOpen: boolean; side: "bottom" | "right" }>({ isOpen: false, side: "bottom" });
  const page = useRef<HTMLDivElement>(null);
  const goTo = useRef<string>(undefined);
  /** What people opened the company from, for the way back. */
  const cameFrom = useRef<{ element: HTMLElement | null; top: number }>(undefined);

  // What had the focus may be gone or hidden after a change. This is where the keyboard goes on.
  useEffect(() => {
    if (!goTo.current) return;
    page.current?.querySelector<HTMLElement>(goTo.current)?.focus();
    goTo.current = undefined;
  });

  const company = companies.find((one) => one.symbol === symbol) ?? companies[0];
  const { price, before } = quotes[company.symbol];
  const range = ranges.find(({ id }) => id === rangeId) ?? ranges[0];
  const isShort = range.count === 40 || range.count === 200;
  const moments = (isShort ? company.minutes : company.days).slice(-range.count);
  const newestMoment = moments.at(-1);
  // A newer price belongs to the last candle and can make it longer.
  const shown: Moment[] = [
    ...moments.slice(0, -1),
    { ...newestMoment, at: newestMoment?.at ?? "", price, ...(newestMoment?.high !== undefined && newestMoment.low !== undefined && { high: Math.max(newestMoment.high, price), low: Math.min(newestMoment.low, price) }) },
  ];
  // A day starts at the last close, and a week at the close before it.
  const from = range.id === "day" ? before : range.id === "week" ? (company.days.at(-6)?.price ?? before) : shown[0].price;

  const position = account.positions.find((one) => one.symbol === company.symbol);
  const ticket = ticketOf(company.symbol);
  const lines: ChartLine[] = [
    ...(range.id === "day" ? [{ label: "Last close", price: before }] : []),
    ...(position ? [{ label: "You paid", price: Math.round(position.cost / position.shares) }] : []),
    ...account.orders.flatMap((order) => (order.symbol === company.symbol && order.limit ? [{ label: `${order.side === "buy" ? "Buy" : "Sell"} ${order.shares}, waiting`, price: order.limit }] : [])),
  ];
  const isLineShown = ticket.hasLimit && ticket.limit !== null && ticket.step !== "done";
  // Compared with what people had at the last close, so buying and selling today does not change it, only the fees do.
  const [start] = useState(() => valueOf(first, (one) => quotes[one].before));
  const value = valueOf(account, (one) => quotes[one].price);
  const total = { value, change: value - start, share: start ? value / start - 1 : 0 };
  const newest = companies.reduce((latest, { minutes }) => ((minutes.at(-1)?.at ?? "") > latest ? (minutes.at(-1)?.at ?? "") : latest), "");

  function open(next: string) {
    if (!companies.some((one) => one.symbol === next)) return;
    const back = page.current?.querySelector<HTMLElement>("[data-back]");
    cameFrom.current = { element: document.activeElement as HTMLElement | null, top: window.scrollY };
    setSymbol(next);
    setIsOpen(true);
    // With everything in view, the focus stays in the list. The back button is only there when it is not.
    if (back && getComputedStyle(back).display === "none") return page.current?.querySelector("[data-desk]")?.scrollTo({ top: 0 });
    goTo.current = "[data-company-title]";
    requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  }

  function close() {
    setIsOpen(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: cameFrom.current?.top ?? 0 });
      cameFrom.current?.element?.focus({ preventScroll: true });
    });
  }

  function cancelOrder(order: Order) {
    void cancel(order, () => {
      // The button goes away. The next order takes over, but only if people are still there.
      const row = page.current?.querySelector(`[data-order="${order.id}"]`);
      if (!row?.contains(document.activeElement)) return;
      const other = row.nextElementSibling ?? row.previousElementSibling;
      goTo.current = other instanceof HTMLElement ? `[data-order="${other.dataset.order}"] [aria-label^=Cancel]` : "#orders";
    });
  }

  async function follow() {
    if (!onWatchedChange) return;
    const { symbol: one, name } = company;
    const isOn = !watched.includes(one);
    const change = (all: string[], add: boolean) => (add ? [one, ...all.filter((other) => other !== one)] : all.filter((other) => other !== one));
    setWatched((all) => change(all, isOn));
    try {
      await onWatchedChange(change(watched, isOn));
    } catch {
      setWatched((all) => change(all, !isOn));
      toast(isOn ? `You do not follow ${name} yet` : `You still follow ${name}`, { description: "It was not saved. Check your connection and try again.", type: "error" });
    }
  }

  function openTicket(side: Side) {
    // An order that is on its way stays as it is.
    if (ticket.step === "write" || ticket.step === "check") change(company.symbol, { side, step: "write", ...(ticket.side !== side && { limit: betterPrice(price, side) }) });
    if (ticket.step === "done") reset(company.symbol, side);
    setDrawer({ isOpen: true, side: matchMedia("(min-width: 48rem)").matches ? "right" : "bottom" });
  }

  const form = (
    <TradingTicket
      key={company.symbol}
      symbol={company.symbol}
      name={company.name}
      price={price}
      account={account}
      ticket={ticket}
      onChange={(part) => change(company.symbol, part)}
      onSend={(checked) => void send(checked)}
      onReset={() => reset(company.symbol, ticket.side)}
    />
  );
  const buttons = (size: "default" | "sm") => (["buy", "sell"] as const).map((side) => (
    <Button key={side} size={size} variant={side === "buy" ? "default" : "secondary"} onClick={() => openTicket(side)} className="flex-1 @3xl/trading:w-16">
      {side === "buy" ? "Buy" : "Sell"}
    </Button>
  ));
  const summary = [
    { name: "Total", value: money(total.value) },
    { name: "Today", value: <Change amount={total.change} share={total.share} /> },
    { name: "Free cash", value: money(freeCash(account)) },
  ];

  return (
    <div ref={page} className="@container/trading flex min-h-dvh w-full flex-col bg-muted text-foreground dark:bg-background">
      <Bar company={brand} logo={logo}>
        <dl className="ml-auto hidden items-center gap-6 text-xs @3xl/trading:flex">
          {summary.map(({ name, value }) => (
            <div key={name} className="flex items-baseline gap-2">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
        {isSample && <p className="ml-auto text-xs text-muted-foreground @3xl/trading:hidden">Sample prices</p>}
      </Bar>

      <main id="main" tabIndex={-1} className="flex-1 outline-none @3xl/trading:grid @3xl/trading:h-[calc(100dvh-3rem)] @3xl/trading:flex-none @3xl/trading:grid-cols-[17.5rem_minmax(0,1fr)] @6xl/trading:grid-cols-[17.5rem_minmax(0,1fr)_18.5rem]">
        <div className={cn("bg-background @3xl/trading:min-h-0 @3xl/trading:overflow-y-auto @3xl/trading:border-r @3xl/trading:[scrollbar-width:thin]", isOpen && "@max-3xl/trading:hidden")}>
          <div className="px-4 pt-4 pb-2 @3xl/trading:hidden">
            <p className="text-sm text-muted-foreground">Everything you have</p>
            <p className="mt-0.5 text-3xl font-semibold tracking-tight tabular-nums">{money(total.value)}</p>
            <p className="mt-1 flex flex-wrap justify-between gap-x-4 text-sm">
              <span>
                <Change amount={total.change} share={total.share} /> <span className="text-muted-foreground">today</span>
              </span>
              <span className="text-muted-foreground tabular-nums">{money(freeCash(account))} free cash</span>
            </p>
          </div>
          <WatchList
            companies={companies}
            watched={watched}
            quotes={quotes}
            open={company.symbol}
            onOpen={open}
            // On phones the list is alone, so the arrow keys only move.
            onMove={(next) => page.current?.querySelector<HTMLElement>("[data-chart]")?.offsetParent && setSymbol(next)}
          />
        </div>

        <div data-desk className={cn("@container/desk flex flex-col @3xl/trading:min-h-0 @3xl/trading:overflow-y-auto @3xl/trading:[scrollbar-width:thin]", isOpen && "@max-3xl/trading:min-h-[calc(100dvh-3rem)]")}>
          <section data-chart aria-label={company.name} className={cn("m-2 rounded-xl border border-transparent bg-card pt-4 pb-4 shadow-(--shadow-box) @3xl/trading:m-3 @3xl/trading:flex @3xl/trading:max-h-144 @3xl/trading:flex-[1_0_auto] @3xl/trading:flex-col", !isOpen && "@max-3xl/trading:hidden")}>
            <div className="mb-3 flex items-center gap-2 px-4">
              <Button data-back variant="ghost" size="icon" aria-label="Back to all companies" onClick={close} className="-ml-2.5 shrink-0 @3xl/trading:hidden">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m14 6-6 6 6 6" />
                </svg>
              </Button>
              <Avatar name={company.name} aria-hidden="true" className="mr-0.5 rounded-md @max-3xl/trading:hidden" />
              <div className="min-w-0 flex-1">
                <h2 data-company-title tabIndex={-1} className="truncate text-base leading-5 font-semibold outline-none">
                  {company.name} <span className="font-normal text-muted-foreground">{company.symbol}</span>
                </h2>
                <p className="truncate text-xs leading-5 text-muted-foreground">{company.about}</p>
              </div>
              {onWatchedChange && (
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`${watched.includes(company.symbol) ? "Following" : "Follow"} ${company.name}`}
                  onClick={() => void follow()}
                >
                  <svg viewBox="0 0 24 24" fill={watched.includes(company.symbol) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" aria-hidden="true">
                    <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />
                  </svg>
                  {watched.includes(company.symbol) ? "Following" : "Follow"}
                </Button>
              )}
              <div className="hidden gap-2 @3xl/trading:flex @6xl/trading:hidden">{buttons("sm")}</div>
            </div>
            <TradingChart
              name={company.name}
              moments={shown}
              from={from}
              rangeName={range.since}
              isShort={isShort}
              look={look}
              lines={lines}
              order={isLineShown ? { label: `${ticket.side === "buy" ? "Buy" : "Sell"}${ticket.shares ? ` ${ticket.shares}` : ""}`, price: ticket.checked && ticket.step !== "write" ? (ticket.checked.order.limit ?? 0) : (ticket.limit ?? 0) } : undefined}
              // A new price has to be checked again. An order that is on its way cannot change.
              onOrderPrice={(limit) => ticket.step !== "sending" && ticket.step !== "failed" && change(company.symbol, { limit, step: "write" })}
            >
              <div className="flex w-full gap-2 @xl/desk:w-auto">
                <SegmentedControl
                  aria-label="Time"
                  className="flex-1"
                  options={ranges.map(({ id, short, name }) => ({
                    value: id,
                    label: (
                      <>
                        <span aria-hidden="true">{short}</span>
                        <span className="sr-only">{name}</span>
                      </>
                    ),
                  }))}
                  value={rangeId}
                  onValueChange={setRangeId}
                />
                {toCandles(shown) && <SegmentedControl aria-label="Chart" iconOnly options={looks} value={look} onValueChange={setLook} />}
              </div>
            </TradingChart>
            {position && (
              <p className="mt-5 px-4 text-sm text-pretty text-muted-foreground tabular-nums @3xl/trading:hidden">
                You own {position.shares} {position.shares === 1 ? "share" : "shares"}, now worth {money(gainOf(position, price).value)}. That is <Change amount={gainOf(position, price).gain} share={gainOf(position, price).share} /> since
                you bought.
              </p>
            )}
          </section>

          <div className={cn("flex flex-col gap-2 px-2 pt-2 pb-8 @3xl/trading:gap-3 @3xl/trading:px-3 @3xl/trading:pt-0", isOpen && "@max-3xl/trading:hidden")}>
            <div className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-1 pt-3 pb-1.5">
              <Positions account={account} companies={companies} quotes={quotes} onOpen={open} />
            </div>
            <div className="rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-1 pt-3 pb-2">
              <Orders orders={account.orders} quotes={quotes} canceling={canceling} onCancel={cancelOrder} onOpen={open} />
            </div>
            <p className="px-4 text-xs text-muted-foreground">
              {/* With newer prices from outside, the last time in the companies is too old. */}
              {newest && !prices && `${isSample ? "Sample prices" : "Prices"} from ${writeDay(new Date(`${newest}Z`))}, ${writeClock(new Date(`${newest}Z`))}. `}
              {isSample && `${prices ? "Sample prices. " : ""}Nothing here is connected to a market.`}
            </p>
          </div>
          {isOpen && <div className="sticky bottom-0 mt-auto flex gap-2 border-t bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] @3xl/trading:hidden">{buttons("default")}</div>}
        </div>

        <aside aria-label="Order" className="hidden min-h-0 overflow-y-auto border-l bg-background p-4 @6xl/trading:block @6xl/trading:[scrollbar-width:thin]">
          {form}
          <TradingFacts company={company} price={price} position={position} />
        </aside>
      </main>

      {/* It opens as high as the order, so the button is always in view. */}
      <Drawer side={drawer.side} snapPoints={[1]} open={drawer.isOpen} onOpenChange={(isDrawerOpen) => setDrawer((now) => ({ ...now, isOpen: isDrawerOpen }))}>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{company.name}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <div className="pb-6">{form}</div>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

function LookIcon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function Bar({ company, logo, children }: Brand & { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center gap-2.5 border-b bg-background px-3">
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary text-sm font-medium text-primary-foreground outline-ring focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      <p className="flex min-w-0 items-center text-sm font-semibold">
        <CompanyMark name={company} logo={logo} className="h-7" />
      </p>
      <h1 className="text-sm text-muted-foreground">Trading</h1>
      {children}
    </header>
  );
}

function Loading() {
  return (
    <div className="@3xl/trading:grid @3xl/trading:grid-cols-[17.5rem_minmax(0,1fr)]">
      <p role="status" className="sr-only">
        Loading the prices
      </p>
      <div className="space-y-6 p-4 @3xl/trading:border-r">
        <Skeleton className="h-8" />
        {[60, 44, 72, 52, 64, 48, 56].map((width) => (
          <div key={width} className="flex items-center justify-between gap-4">
            <Skeleton className="h-8" style={{ width: `${width}%` }} />
            <Skeleton className="h-4 w-14" />
          </div>
        ))}
      </div>
      <div className="hidden p-6 @3xl/trading:block">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="mt-6 h-9 w-32" />
        <Skeleton className="mt-6 h-80" />
      </div>
    </div>
  );
}
