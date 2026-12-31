"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, sum, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { addUpOrder, type OrderItem } from "@/components/presets/checkout-sums";
import { CompanyMark } from "@/components/presets/company-mark";
import { AddressForm, type OrderAddress } from "@/components/presets/order-summary-address";
import { CancelQuestion } from "@/components/presets/order-summary-cancel";
import { Paper, ReceiptItem, ReceiptSums, type Refund, RefundPaper } from "@/components/presets/order-summary-paper";
import { useSecondsLeft, writeTime } from "@/components/presets/order-summary-time";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface PlacedOrder {
  number: string;
  /** Such as "2026-12-23". */
  day: string;
  email: string;
  items: OrderItem[];
  /** The code that gave a discount on the goods, and how much. */
  code?: string;
  percent: number;
  /** The first and the last day on which it can arrive. */
  delivery: { name: string; price: number; from: string; to: string };
  address: OrderAddress;
  /** The last four digits of the card. */
  card: string;
  /** What was cancelled before. The items above stay as they were bought. */
  refunds?: Refund[];
}

export interface OrderChange {
  items: { id: string; count: number }[];
  /** What people were promised. Work it out again on your server. */
  refund: number;
}

export interface OrderSummaryProps {
  /** The name of your shop, on the receipt. */
  company: string;
  /** Your logo, as an svg or an img. It takes the place of the name. */
  logo?: ReactNode;
  /** Leave it out while you load. */
  order?: PlacedOrder;
  /** For how many seconds people can still change it. Your server knows. Without it, nothing can be changed. */
  changeSeconds?: number;
  /** The tax inside the prices, in hundredths of a percent, so 8.25% is 825. */
  taxRate: number;
  /** Cancels items and pays them back. Throw an error when it did not work, also when it is too late by the clock of your server. */
  onCancel: (change: OrderChange) => Promise<unknown>;
  /** Saves the new address. Throw an error when it did not work. */
  onAddress: (address: OrderAddress) => Promise<unknown>;
  /** Where people see where the parcel is. Without it, there is no button for it. */
  trackHref?: string;
  /** What it says when the order can no longer be changed, such as how people send something back. */
  lateNote?: string;
  /** When cancelled things are paid back, such as "It is on your card within 5 days." */
  refundNote?: string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function OrderSummary({ loading, order, ...props }: OrderSummaryProps) {
  // Another order starts fresh.
  return loading || !order ? <Loading /> : <Summary key={order.number} order={order} {...props} />;
}

function Summary({
  company,
  logo,
  order,
  changeSeconds = 0,
  taxRate,
  onCancel,
  onAddress,
  trackHref,
  lateNote = "This order can no longer be changed.",
  refundNote,
  currency = "USD",
  locale = "en-US",
}: Omit<OrderSummaryProps, "loading" | "order"> & { order: PlacedOrder }) {
  const [refunds, setRefunds] = useState<Refund[]>(order.refunds ?? []);
  const [address, setAddress] = useState(order.address);
  // What your server knows by now counts. The same in a new object changes nothing.
  const [loaded, setLoaded] = useState(order);
  if (loaded !== order) {
    setLoaded(order);
    if (!isSame(loaded.refunds, order.refunds)) setRefunds(order.refunds ?? []);
    if (!isSame(loaded.address, order.address)) setAddress(order.address);
  }
  /** What people are changing: the id of an item, "all", or "address". */
  const [open, setOpen] = useState<string>();
  const [count, setCount] = useState(1);
  const [state, setState] = useState<"saving" | "failed">();
  const [news, setNews] = useState("");
  const question = useRef<HTMLHeadingElement>(null);
  const timeTitle = useRef<HTMLHeadingElement>(null);
  const lastRefund = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const left = useSecondsLeft(changeSeconds);

  const money = moneyWriter(locale, currency);
  const day = dayWriter(locale, { weekday: "long", month: "long", day: "numeric" });
  const saving = state === "saving";
  const cancelledOf = (id: string) => sum(refunds.flatMap(({ items }) => items.filter((item) => item.id === id).map(({ count }) => count)));
  const items = order.items.map((item) => ({ ...item, count: item.count - cancelledOf(item.id) }));
  const addUp = (list: OrderItem[]) => addUpOrder(list, order.delivery.price, order.percent, taxRate);
  const paid = addUp(order.items);
  const now = addUp(items);
  const isEmpty = now.count === 0;
  const whole = refunds.length > 0 ? "everything else" : "the whole order";
  const canChange = left > 0 && !isEmpty;
  // A change that is on its way may still finish when the time is over.
  const asking = canChange || saving ? open : undefined;
  const after = addUp(items.map((item) => (asking === "all" ? { ...item, count: 0 } : item.id === asking ? { ...item, count: item.count - count } : item)));

  /** Opens a question. The title gets the focus and not a field, so no keyboard opens on a phone. */
  function ask(what: string) {
    if (saving) return;
    flushSync(() => {
      setOpen(what);
      setCount(1);
      setState(undefined);
      setNews("");
    });
    question.current?.focus({ preventScroll: true });
    question.current?.parentElement?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  function close() {
    const what = open;
    flushSync(() => {
      setOpen(undefined);
      setState(undefined);
    });
    root.current?.querySelector<HTMLElement>(`[data-ask="${CSS.escape(what ?? "")}"]`)?.focus();
  }

  async function cancel() {
    if (saving || !asking) return;
    const gone = items.filter((item) => item.count > 0 && (asking === "all" || item.id === asking)).map((item) => ({ ...item, count: asking === "all" ? item.count : count }));
    const refund: Refund = {
      name: asking === "all" ? whole : gone[0].count > 1 ? `${gone[0].count} × ${gone[0].name}` : gone[0].name,
      items: gone.map(({ id, count }) => ({ id, count })),
      goods: now.goods - after.goods,
      discount: now.discount - after.discount,
      delivery: now.delivery - after.delivery,
      total: now.total - after.total,
    };
    setState("saving");
    try {
      await onCancel({ items: refund.items, refund: refund.total });
    } catch {
      setState("failed");
      return;
    }
    flushSync(() => {
      setRefunds((all) => [...all, refund]);
      setOpen(undefined);
      setState(undefined);
      setNews(`Cancelled. You get ${money(refund.total)} back.`);
    });
    lastRefund.current?.focus();
  }

  async function move(next: OrderAddress) {
    if (saving) return;
    setState("saving");
    try {
      await onAddress(next);
    } catch {
      setState("failed");
      return;
    }
    flushSync(() => {
      setAddress(next);
      setNews("Saved. We send it to the new address.");
    });
    close();
  }

  // When the time ends, the question closes. People who were in it go on from the sentence that says so.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !asking && left === 0 && document.activeElement === document.body) timeTitle.current?.focus();
    wasOpen.current = asking !== undefined;
  }, [asking, left]);

  const askAbout = (id: string, name: string) => (
    <CancelQuestion
      title={question}
      name={name}
      count={count}
      most={id === "all" ? undefined : items.find((item) => item.id === id)?.count}
      onCount={setCount}
      before={now}
      after={after}
      money={money}
      saving={saving}
      failed={state === "failed"}
      onConfirm={cancel}
      onKeep={close}
      onColor={id === "all"}
    />
  );

  return (
    <div ref={root} className="@container w-full max-w-4xl text-sm">
      <p role="status" className="sr-only">
        {news}
      </p>
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-72">
          <h2 className="text-3xl leading-10 font-semibold tracking-tight text-balance">{isEmpty ? "Your order is cancelled" : "Thank you for your order"}</h2>
          <p className="mt-1 text-base text-pretty text-muted-foreground wrap-anywhere">
            {isEmpty ? `Everything you paid comes back.${refundNote ? ` ${refundNote}` : ""}` : `A copy of the receipt is on its way to ${order.email}.`}
          </p>
        </div>
        <Button variant="secondary" onClick={() => window.print()}>
          <Icon path="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z" />
          Print
        </Button>
      </header>

      {!isEmpty && (
        <section aria-labelledby="order-summary-time" className={cn("mt-6 rounded-xl p-4 transition-colors duration-500 motion-reduce:transition-none @lg:px-4", canChange ? "bg-blue-soft text-blue-ink" : "bg-muted")}>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex min-w-0 flex-1 basis-60 items-center gap-3">
              <Icon path="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" className="size-5" />
              <h3 ref={timeTitle} id="order-summary-time" tabIndex={-1} className="font-medium text-pretty tabular-nums outline-none">
                {canChange ? (
                  <>
                    You can change this order for{" "}
                    <span role="timer" className="font-semibold">
                      {writeTime(left)}
                    </span>
                  </>
                ) : (
                  lateNote
                )}
              </h3>
            </div>
            {canChange && asking !== "all" && (
              <button type="button" data-ask="all" onClick={() => ask("all")} className="min-h-6 @max-lg:ml-8 cursor-pointer rounded-(--radius-button) font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
                Cancel {whole}
              </button>
            )}
          </div>
          {asking === "all" && <Opening>{askAbout("all", whole)}</Opening>}
        </section>
      )}

      {!isEmpty && (
        <div className="mt-7 grid items-start gap-7 @2xl:grid-cols-2 @2xl:gap-10">
          <section aria-label="Delivery">
            <h3 className="text-base font-semibold">Arrives</h3>
            <p className="mt-1.5 text-pretty">{order.delivery.from === order.delivery.to ? day(order.delivery.from) : `${day(order.delivery.from)}, or ${day(order.delivery.to)}`}</p>
            {trackHref && (
              <a href={trackHref} className={cn(buttonVariants({ variant: "secondary" }), "mt-3")}>
                Track the parcel
              </a>
            )}
          </section>
          <section aria-label="Address">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-base font-semibold">Goes to</h3>
              {canChange && asking !== "address" && (
                <button
                  type="button"
                  data-ask="address"
                  aria-label="Change the address"
                  onClick={() => ask("address")}
                  className="min-h-6 cursor-pointer rounded-(--radius-button) text-muted-foreground underline underline-offset-4 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
                >
                  Change
                </button>
              )}
            </div>
            {asking === "address" ? (
              <Opening>
                <AddressForm title={question} address={address} saving={saving} failed={state === "failed"} onSave={move} onCancel={close} />
              </Opening>
            ) : (
              <address className="mt-1.5 not-italic wrap-anywhere">
                {address.name}
                <br />
                {address.street}
                <br />
                {address.city}, {address.zip}
                <br />
                {address.country}
              </address>
            )}
          </section>
        </div>
      )}

      <section aria-label="Receipt" className="mt-7 rounded-2xl bg-muted px-3 pt-4 pb-6 @lg:px-10 @lg:pt-9 @lg:pb-11">
        <div data-receipt="" className="mx-auto max-w-2xl @2xl:text-base">
          <Paper>
            <div className="flex flex-wrap items-center justify-between gap-x-4 border-b border-dashed border-input pb-4">
              <h3>
                <CompanyMark name={company} logo={logo} />
              </h3>
              <p className="text-muted-foreground tabular-nums">
                Order {order.number}, {dayWriter(locale, { month: "short", day: "numeric", year: "numeric" })(order.day)}
              </p>
            </div>
            <ul className="divide-y divide-dashed divide-input">
              {order.items.map((item, index) => (
                <ReceiptItem
                  key={item.id}
                  item={item}
                  cancelled={item.count - items[index].count}
                  money={money}
                  action={
                    canChange &&
                    asking !== item.id &&
                    items[index].count > 0 && (
                      <button
                        type="button"
                        data-ask={item.id}
                        aria-label={`Cancel ${item.name}`}
                        onClick={() => ask(item.id)}
                        className="min-h-6 cursor-pointer rounded-(--radius-button) text-muted-foreground underline underline-offset-4 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 print:hidden pointer-coarse:relative pointer-coarse:after:absolute pointer-coarse:after:-inset-2"
                      >
                        Cancel
                      </button>
                    )
                  }
                >
                  {asking === item.id && <Opening>{askAbout(item.id, item.name)}</Opening>}
                </ReceiptItem>
              ))}
            </ul>
            <ReceiptSums sums={paid} code={order.code} percent={order.percent} deliveryName={order.delivery.name} money={money} paidWith={`Card ending in ${order.card}`} />
          </Paper>
          {refunds.map((refund, index) => (
            <RefundPaper key={index} refund={refund} title={index === refunds.length - 1 ? lastRefund : undefined} note={refundNote} money={money} />
          ))}
          {refunds.length > 0 && (
            <p className="mt-5 flex items-baseline justify-between gap-4 px-4 @lg:px-6">
              <span className="text-base font-semibold">The order is now</span>
              <AnimatedCounter value={now.total / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} className="text-2xl font-semibold tracking-tight" />
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

/** Opens in place, and moves what is below it down. */
function Opening({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-rows-[1fr] transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:grid-rows-[0fr] starting:opacity-0 print:hidden">
      <div className="min-h-0 overflow-y-clip pt-3">{children}</div>
    </div>
  );
}

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function Loading() {
  return (
    <div className="@container w-full max-w-4xl">
      <p role="status" className="sr-only">
        Loading your order
      </p>
      <div aria-hidden="true">
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="mt-3 w-64 max-w-full" />
        <Skeleton className="mt-6 h-14 rounded-xl" />
        <div className="mt-7 grid gap-7 @2xl:grid-cols-2 @2xl:gap-10">
          {["arrives", "address"].map((key) => (
            <div key={key} className="flex flex-col gap-4">
              <Skeleton className="w-24" />
              <Skeleton className="w-48" />
              <Skeleton className="w-40" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-7 h-96 rounded-2xl" />
      </div>
    </div>
  );
}
