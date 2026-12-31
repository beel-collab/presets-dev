"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/presets/button";
import { MoneyInput } from "@/components/presets/money-input";
import { NumberField } from "@/components/presets/number-field";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { describeOrder, money } from "@/components/presets/trading-lists";
import { type Account, currency, estimate, fee, findProblem, freeCash, freeShares, isReached, locale, type Order } from "@/components/presets/trading-math";
import { betterPrice, type Ticket } from "@/components/presets/trading-state";
import { cn } from "@/lib/utils";

const count = new Intl.NumberFormat(locale).format;
const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format;

export interface TradingTicketProps {
  symbol: string;
  name: string;
  price: number;
  account: Account;
  ticket: Ticket;
  onChange: (part: Partial<Ticket>) => void;
  onSend: (checked: { order: Order; price: number }) => void;
  /** Starts a new order. */
  onReset: () => void;
}

/** Writes an order, shows it once more in plain words, and only then sends it. */
export function TradingTicket({ symbol, name, price, account, ticket, onChange, onSend, onReset }: TradingTicketProps) {
  const { side, shares, hasLimit, limit, step, checked, answer } = ticket;
  const box = useRef<HTMLDivElement>(null);
  const seen = useRef(step);
  const isBuy = side === "buy";
  const held = freeShares(account, symbol);
  const cash = freeCash(account);

  const draft = { symbol, side, shares: shares ?? 0, limit: hasLimit ? (limit ?? 0) : undefined };
  const isWritten = Boolean(shares) && (!hasLimit || Boolean(limit));
  const problem = isWritten ? findProblem(account, draft, price) : undefined;
  const sums = estimate(draft, price);

  // Every step takes the place of the one before it, so the keyboard goes on at the new one.
  useEffect(() => {
    if (seen.current === step) return;
    const wasWriting = seen.current === "write";
    seen.current = step;
    if (step === "sending") return;
    const target = { write: "[data-shares] input", check: "[data-title]", failed: "[data-send]", done: "[data-title]" }[step];
    // In a drawer that is just closing, there is nothing to focus.
    if (wasWriting || box.current?.contains(document.activeElement) || document.activeElement === document.body) box.current?.querySelector<HTMLElement>(target)?.focus();
  }, [step]);

  if (step === "done" && checked && answer) {
    const { order } = checked;
    const isFilled = answer.status === "filled";
    const each = answer.status === "filled" ? answer.price : (order.limit ?? price);
    return (
      <div ref={box} className="flex flex-col gap-4">
        <Mark isWaiting={!isFilled} />
        <div className="space-y-1.5">
          <h2 data-title tabIndex={-1} className="text-lg leading-snug font-semibold tracking-tight text-balance outline-none">
            {isFilled ? `${order.side === "buy" ? "Bought" : "Sold"} ${count(order.shares)} ${name}` : "Your order is waiting"}
          </h2>
          <p className="text-sm text-pretty text-muted-foreground">
            {isFilled
              ? `At ${money(each)} each. ${order.side === "buy" ? "You paid" : "You got"} ${money(estimate({ ...order, limit: undefined }, each).total)}, with the fee.`
              : `${describeOrder(order, name)}. You can cancel it until then.`}
          </p>
        </div>
        <Button variant="secondary" onClick={onReset}>
          New order
        </Button>
      </div>
    );
  }

  if (step !== "write" && checked) {
    const { order } = checked;
    // With a price of their own, people see the worst that can happen.
    const now = estimate({ ...order, limit: undefined }, order.limit ?? checked.price);
    const isMoved = price !== checked.price && order.limit === undefined && step === "check";
    const willWait = !isReached(order, checked.price);
    const [has, after] = [account.positions.find((one) => one.symbol === symbol)?.shares ?? 0, order.side === "buy" ? order.shares : -order.shares];
    const isSending = step === "sending";
    return (
      <div ref={box} className="flex flex-col gap-4">
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground">Check your order</p>
          <h2 data-title tabIndex={-1} className="text-lg leading-snug font-semibold tracking-tight text-balance tabular-nums outline-none">
            {describeOrder(order, name)}
          </h2>
          {willWait && <p className="text-sm text-pretty text-muted-foreground">It waits until the price gets there. Maybe it never does.</p>}
        </div>
        <Sums
          rows={[
            [`${count(order.shares)} × ${money(now.each)}`, money(now.amount)],
            ["Fee", money(fee)],
          ]}
          total={[`${order.side === "buy" ? "You pay" : "You get"} ${order.limit === undefined ? "about" : order.side === "buy" ? "at most" : "at least"}`, money(now.total)]}
        />
        <p className="text-xs text-muted-foreground tabular-nums">
          After that you own {count(has + after)} {has + after === 1 ? "share" : "shares"} of {name}.
        </p>
        {isMoved && (
          <p role="status" className="rounded-md bg-orange-soft px-3 py-2 text-sm text-orange-ink">
            The price is {money(price)} now.
          </p>
        )}
        {step === "failed" && (
          <p role="alert" className="text-sm text-pretty text-destructive">
            We got no answer, so the order may have gone through. Send it again to find out. It cannot go through twice.
          </p>
        )}
        <div className="flex gap-2">
          {/* Without an answer, a new order could buy everything twice. Only the same one can go out again. */}
          {step !== "failed" && (
            <Button variant="secondary" disabled={isSending} focusableWhenDisabled onClick={() => onChange({ step: "write" })}>
              Back
            </Button>
          )}
          {isMoved ? (
            <Button data-send className="flex-1" onClick={() => onChange({ checked: { order, price } })}>
              Check it again
            </Button>
          ) : (
            <Button data-send className="flex-1" disabled={isSending} focusableWhenDisabled onClick={() => onSend(checked)}>
              {isSending ? "Sending" : step === "failed" ? "Send again" : `${order.side === "buy" ? "Buy" : "Sell"} ${count(order.shares)} ${order.shares === 1 ? "share" : "shares"}`}
            </Button>
          )}
        </div>
      </div>
    );
  }

  const words = {
    shares: "Only whole shares work here.",
    limit: "Enter a price.",
    cash: `This is more than the ${money(cash)} you can use.`,
    held: held > 0 ? `You can sell ${count(held)}.` : "You have no shares to sell.",
  };
  const away = hasLimit && limit ? limit / price - 1 : 0;

  return (
    <div ref={box}>
      <form
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!isWritten || problem) return box.current?.querySelector<HTMLElement>(shares && !problem ? "[data-limit] input" : "[data-shares] input")?.focus();
          // The id belongs to this order from now on, also when it has to go out twice.
          onChange({ step: "check", checked: { order: { ...draft, id: crypto.randomUUID() }, price } });
        }}
      >
        <SegmentedControl
          aria-label="What to do"
          className="w-full"
          options={[
            { value: "buy", label: "Buy" },
            { value: "sell", label: "Sell" },
          ]}
          value={side}
          onValueChange={(next) => onChange({ side: next, limit: hasLimit ? betterPrice(price, next) : null })}
        />
        <div data-shares className="space-y-2">
          <div className="flex h-5 items-center justify-between text-sm">
            <span className="font-medium">Shares</span>
            {!isBuy && held > 0 && (
              <button type="button" onClick={() => onChange({ shares: held })} className="cursor-pointer rounded-sm text-muted-foreground underline underline-offset-4 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2">
                All {count(held)}
              </button>
            )}
          </div>
          <NumberField aria-label="Shares" min={0} max={1_000_000} step={1} largeStep={10} locale={locale} value={shares} onValueChange={(next) => onChange({ shares: next })} className="w-full" />
        </div>
        <div data-limit className="space-y-2">
          <p className="text-sm font-medium">Price</p>
          <SegmentedControl
            aria-label="Price"
            className="w-full"
            options={[
              { value: "now", label: "Price now" },
              { value: "mine", label: "My price" },
            ]}
            value={hasLimit ? "mine" : "now"}
            onValueChange={(next) => onChange({ hasLimit: next === "mine", limit: limit ?? betterPrice(price, side) })}
          />
          {hasLimit && (
            <>
              <MoneyInput aria-label="My price" currency={currency} locale={locale} value={limit} onValueChange={(next) => onChange({ limit: next })} />
              <p className="text-xs text-pretty text-muted-foreground">
                {!limit
                  ? "Or drag the line in the chart."
                  : isReached({ side, limit }, price)
                    ? `The price is already there, so you ${isBuy ? "buy" : "sell"} right away at about ${money(price)}.`
                    : `Waits until the price ${isBuy ? "falls" : "rises"} ${percent(Math.abs(away)) === percent(0) ? "a little" : percent(Math.abs(away))}. You can also drag the line in the chart.`}
              </p>
            </>
          )}
        </div>
        <Sums
          rows={[
            [isWritten ? `${count(draft.shares)} × ${money(sums.each)}` : "Shares", isWritten ? money(sums.amount) : money(0)],
            ["Fee", money(fee)],
          ]}
          total={[isBuy ? "You pay about" : "You get about", isWritten ? money(sums.total) : money(0)]}
        />
        <div className="space-y-2">
          <Button type="submit" className="w-full">
            Check order
          </Button>
          <p role="status" className="min-h-8 text-center text-xs text-pretty text-muted-foreground tabular-nums">
            {problem ? <span className="text-destructive">{words[problem]}</span> : isBuy ? `You can use ${money(cash)}` : `You can sell ${count(held)} ${held === 1 ? "share" : "shares"}`}
          </p>
        </div>
      </form>
    </div>
  );
}

function Sums({ rows, total }: { rows: [string, string][]; total: [string, string] }) {
  return (
    <dl className="space-y-1.5 rounded-lg bg-muted p-3 text-sm tabular-nums">
      {rows.map(([name, value]) => (
        <div key={name} className="flex justify-between gap-3 text-muted-foreground">
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-3 font-medium">
        <dt>{total[0]}</dt>
        <dd>{total[1]}</dd>
      </div>
    </dl>
  );
}

function Mark({ isWaiting }: { isWaiting: boolean }) {
  return (
    <span aria-hidden="true" className={cn("grid size-12 place-items-center rounded-full transition-[opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:scale-75 starting:opacity-0", isWaiting ? "bg-blue-soft text-blue-ink" : "bg-green-soft text-green-ink")}>
      <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={isWaiting ? "M12 6.5V12l3.5 2" : "m7 12.5 3.5 3.5L17.5 8"} />
      </svg>
    </span>
  );
}
