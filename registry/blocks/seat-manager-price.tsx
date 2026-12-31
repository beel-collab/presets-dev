"use client";

import type { ReactNode, RefObject } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Fold } from "@/components/presets/members-row";
import { NumberField } from "@/components/presets/number-field";
import { getSeatChange, nextBill, type SeatBill } from "@/components/presets/seat-manager-sums";

export const seatsOf = (count: number) => (count === 1 ? "1 seat" : `${count} seats`);

export interface SeatPriceProps {
  title: RefObject<HTMLHeadingElement | null>;
  bill: SeatBill;
  /** The seats until the next payment. */
  paid: number;
  /** The seats from the next payment on. */
  next: number;
  /** The number people are trying out. */
  draft?: number;
  onDraft: (seats?: number) => void;
  /** Who gets one of the new seats. */
  forWhom?: string;
  onConfirm: (seats: number, due: number) => void;
  onCancel: () => void;
  saving: boolean;
  failed: boolean;
  /** What was just done, such as "You paid $26.72 for 2 seats." */
  news: string;
  today: string;
  taxName: string;
  card?: string;
  billingHref: string;
  currency: string;
  locale: string;
}

/** The number of seats, and what a change costs now and on the next bill. */
export function SeatPrice({ title, bill, paid, next, draft, onDraft, forWhom, onConfirm, onCancel, saving, failed, news, today, taxName, card, billingHref, currency, locale }: SeatPriceProps) {
  const money = moneyWriter(locale, currency);
  const short = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  const day = dayWriter(locale, { month: "long", day: "numeric", year: bill.period === "year" ? "numeric" : undefined });
  const near = dayWriter(locale, { month: "short", day: "numeric", year: bill.period === "year" ? "numeric" : undefined });
  const to = draft ?? next;
  const { added, price, tax, due, then } = getSeatChange(bill, paid, to, today);
  const end = day(bill.end);
  const bills = { now: nextBill(bill, next), before: nextBill({ ...bill, taxRate: 0 }, next) };

  return (
    <section aria-labelledby="seat-manager-price" className="m-2 flex flex-col rounded-lg bg-muted p-4">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h3 ref={title} id="seat-manager-price" tabIndex={-1} className="text-base font-semibold text-pretty outline-none wrap-anywhere">
            {forWhom ? `A seat for ${forWhom}` : "Seats you pay for"}
          </h3>
          <p className="mt-0.5 text-pretty text-muted-foreground tabular-nums">
            {short(bill.price)} each, {bill.period === "year" ? "yearly" : "monthly"}
          </p>
        </div>
        <NumberField
          aria-label="Seats you pay for"
          value={to}
          onValueChange={(value) => value !== null && onDraft(value === next ? undefined : value)}
          min={1}
          max={9999}
          step={1}
          format={{ maximumFractionDigits: 0 }}
          locale={locale}
          readOnly={saving}
          className="w-32 shrink-0"
        />
      </div>

      {draft === undefined ? (
        <div className="mt-5 border-t border-input pt-4">
          <div role="status">{news && <p className="mb-3 font-medium text-pretty">{news}</p>}</div>
          <dl className="flex flex-col gap-2.5 tabular-nums">
            <Line name={next === paid ? seatsOf(next) : `${seatsOf(paid)} until ${end}, then ${next}`}>{money(next * bill.price)}</Line>
            {bill.other.map((line) => (
              <Line key={line.label} name={line.label}>
                {money(line.price)}
              </Line>
            ))}
            <Line name={taxName}>{money(bills.now - bills.before)}</Line>
            <Line name={`Next payment, ${end}`} strong>
              {money(bills.now)}
            </Line>
          </dl>
          {failed && <Problem paid={paid} billingHref={billingHref} pays={false} />}
          {next !== paid && (
            <Button variant="secondary" loading={saving} onClick={() => onConfirm(paid, 0)} className="mt-4 w-full bg-card hover:not-data-disabled:bg-card/60">
              Keep {seatsOf(paid)}
            </Button>
          )}
        </div>
      ) : (
        <Fold open>
          <div className="mt-5 border-t border-input pt-4">
            {added > 0 && (
              <dl className="mb-4 flex flex-col gap-2.5 border-b border-input pb-4 tabular-nums">
                <Line name={`${seatsOf(added)}, ${near(today)} to ${near(bill.end)}`}>{money(price)}</Line>
                <Line name={taxName}>{money(tax)}</Line>
              </dl>
            )}
            <p className="flex items-baseline justify-between gap-4">
              <span className="text-base font-semibold">Today</span>
              <AnimatedCounter value={due / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} className="text-2xl font-semibold tracking-tight" />
            </p>
            {added === 0 && (
              <p className="mt-1 text-pretty text-muted-foreground">
                {to === paid ? "They are paid already." : `You keep all ${seatsOf(paid)} until ${end}. Nothing is paid back.`}
              </p>
            )}
            <dl className="mt-3 tabular-nums">
              <Line name={`On ${end}`}>
                <span className="text-muted-foreground line-through">
                  <span className="sr-only">Before </span>
                  {money(bills.now)}
                </span>{" "}
                <span className="font-medium">
                  <span className="sr-only">Now </span>
                  {money(then)}
                </span>
              </Line>
            </dl>
            {failed && <Problem paid={paid} billingHref={billingHref} pays={due > 0} />}
            <div className="mt-5 flex flex-col gap-2">
              <Button loading={saving} onClick={() => onConfirm(to, due)} className="h-auto pointer-coarse:min-h-10 min-h-9 py-2 whitespace-normal">
                {due > 0 ? `Pay ${money(due)} and add ${seatsOf(added)}` : added > 0 ? `Add ${seatsOf(added)}` : to === paid ? `Keep ${seatsOf(to)}` : `Change to ${seatsOf(to)} on ${end}`}
              </Button>
              <Button variant="ghost" disabled={saving} onClick={onCancel} className="min-h-9 pointer-coarse:min-h-10">
                Cancel
              </Button>
            </div>
            {card && due > 0 && <p className="mt-2 text-center text-pretty text-muted-foreground">With the card ending in {card}</p>}
          </div>
        </Fold>
      )}
    </section>
  );
}

function Line({ name, strong, children }: { name: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4">
      <dt className={strong ? "font-semibold" : "min-w-0 text-pretty text-muted-foreground wrap-anywhere"}>{name}</dt>
      <dd className={strong ? "ml-auto font-semibold" : "ml-auto"}>{children}</dd>
    </div>
  );
}

function Problem({ paid, billingHref, pays }: { paid: number; billingHref: string; pays: boolean }) {
  return (
    <p role="alert" className="mt-4 text-pretty text-destructive">
      {pays ? (
        <>
          The payment did not work. You still have {seatsOf(paid)}, and nothing was charged. Try again, or{" "}
          <a href={billingHref} className="rounded-sm font-medium underline underline-offset-4 outline-ring focus-visible:outline-2">
            use another card
          </a>
          .
        </>
      ) : (
        "That did not work. Nothing has changed. Try again."
      )}
    </p>
  );
}
