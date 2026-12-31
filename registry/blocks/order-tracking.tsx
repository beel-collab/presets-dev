"use client";

import { type ReactNode, useId, useRef, useState } from "react";
import { dayWriter, moneyWriter, sum } from "@/components/presets/billing-money";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { CopyValue } from "@/components/presets/copy-button";
import { EmptyState } from "@/components/presets/empty-state";
import { OrderRoute, type OrderStop } from "@/components/presets/order-tracking-route";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface TrackedOrder {
  number: string;
  /** Prices are for one, with tax, in the smallest unit, such as cents. */
  items: { name: string; count: number; price: number }[];
  delivery: number;
  /** The day you said first, such as "2026-12-27". */
  promised: string;
  /** The day it comes as far as you know now. null when nobody knows. */
  expected: string | null;
  /** The hours, such as ["13:00", "16:00"]. */
  hours?: [string, string];
  stops: OrderStop[];
  /** Why it is late, in one sentence. */
  reason?: string;
  /** The day a new parcel would come. */
  replacementOn: string;
  /** When it is not there by this day, you pay everything back without being asked. Leave it out when you do not. */
  refundOn?: string;
  /** How the money comes back, such as "It takes 3 to 5 days, to the card you paid with." */
  refundNote?: string;
  /** What to do when the first parcel still comes, such as "Keep it closed and we collect it." */
  returnNote?: string;
  parcel: string;
  parcelHref: string;
  /** Where the driver leaves it when nobody is home. */
  place: string;
  places: string[];
  /** What people chose before because it is late, when they come back to this page. */
  solved?: LateChoice;
}

export type LateChoice = "wait" | "again" | "money";

export interface OrderTrackingProps {
  /** Leave it out while you load. */
  order?: TrackedOrder;
  /** Sends a new parcel or the money. Throw an error when it did not work. */
  onSolve: (choice: LateChoice) => Promise<unknown>;
  /** Saves where the driver leaves it. Throw an error when it did not work. Without it, people cannot change the place. */
  onPlaceChange?: (place: string) => Promise<unknown>;
  currency?: string;
  locale?: string;
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
}

export function OrderTracking({ order, onSolve, onPlaceChange, currency = "USD", locale = "en-US", loading, failed, onRetry }: OrderTrackingProps) {
  const [chosen, setChosen] = useState<{ order: string; choice: LateChoice }>();
  const title = useRef<HTMLHeadingElement>(null);

  if (loading) return <Loading />;
  if (failed) {
    return (
      <Card className="w-full max-w-2xl p-0">
        <EmptyState
          kind="error"
          as="h2"
          title="We could not find the parcel"
          description="It is still on its way. Only this page has a problem."
          action={
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      </Card>
    );
  }

  if (!order) return <Loading />;

  /** What people chose because this order is late. */
  const solved = chosen?.order === order.number ? chosen.choice : order.solved;
  const money = moneyWriter(locale, currency);
  const long = dayWriter(locale, { weekday: "long", month: "long", day: "numeric" });
  const day = dayWriter(locale);
  const total = sum(order.items.map(({ count, price }) => count * price)) + order.delivery;
  const arrived = order.stops.at(-1)?.at;
  const daysLate = order.expected ? Math.round((Date.parse(order.expected) - Date.parse(order.promised)) / 86_400_000) : 0;
  const isLate = !arrived && (order.expected === null || daysLate > 0);

  return (
    <Card className="@container w-full max-w-2xl gap-0 p-0 text-sm">
      <div className="p-4 @lg:p-6">
        <p className="text-muted-foreground">Order {order.number}</p>
        <h2 ref={title} tabIndex={-1} className="mt-1 text-2xl font-semibold tracking-tight text-balance outline-none @lg:text-3xl">
          {solved === "money"
            ? `${money(total)} is on its way back to you`
            : solved === "again"
              ? `A new parcel arrives ${long(order.replacementOn)}`
              : arrived
                ? `Arrived ${long(arrived)}`
                : order.expected
                  ? `Arrives ${long(order.expected)}`
                  : "We do not know when it arrives"}
        </h2>
        <p role="status" className="mt-1.5 text-pretty text-muted-foreground">
          {solved === "money" ? (
            [order.refundNote ?? "It goes to where you paid from.", order.returnNote].join(" ")
          ) : solved === "again" ? (
            ["It costs you nothing.", order.returnNote].join(" ")
          ) : arrived ? (
            `${writeTime(arrived, locale)}. ${order.place}.`
          ) : (
            <>
              {order.expected && order.hours && `${writeTime(order.hours[0], locale, order.hours[1])}`}
              {isLate && (
                <span className="mt-2 block leading-6">
                  {daysLate > 0 && (
                    <span className="mb-1 block @lg:inline">
                      <Badge variant="orange">{daysLate === 1 ? "1 day" : `${daysLate} days`} late</Badge>
                    </span>
                  )}{" "}
                  We said <s className="whitespace-nowrap">{long(order.promised)}</s>. {order.reason}
                </span>
              )}
            </>
          )}
        </p>
        <div className="mt-7">
          <OrderRoute stops={order.stops} stopped={solved === "money" || solved === "again"} write={(at) => `${dayWriter(locale, { month: "short", day: "numeric" })(at)}, ${writeTime(at, locale)}`} />
        </div>
      </div>

      {isLate && !solved && (
        <Late
          order={order}
          total={money(total)}
          day={day}
          onSolve={async (choice) => {
            await onSolve(choice);
            setChosen({ order: order.number, choice });
            // The buttons are gone. The title says what happens now.
            title.current?.focus();
          }}
        />
      )}

      {!arrived && !solved && onPlaceChange && <Place order={order} onChange={onPlaceChange} />}

      <div className="border-t p-4 @lg:px-6 @lg:py-5">
        <ul aria-label="What is in it" className="flex flex-col gap-2.5 tabular-nums">
          {order.items.map(({ name, count, price }, index) => (
            <Line key={index} name={count > 1 ? `${count} × ${name}` : name}>
              {money(count * price)}
            </Line>
          ))}
          <Line name="Delivery">{order.delivery ? money(order.delivery) : "Free"}</Line>
          <Line name="Total" strong>
            {money(total)}
          </Line>
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-x-2 border-t pt-4 text-muted-foreground">
          <a href={order.parcelHref} className="rounded-sm py-1 text-foreground underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2">
            Follow it at the carrier
          </a>
          <CopyValue value={order.parcel} className="max-w-full @max-md:-ml-2 @md:ml-auto" />
        </div>
      </div>
    </Card>
  );
}

function Late({ order, total, day, onSolve }: { order: TrackedOrder; total: string; day: (day: string) => string; onSolve: (choice: LateChoice) => Promise<unknown> }) {
  const [choice, setChoice] = useState<LateChoice>("wait");
  const [state, setState] = useState<"idle" | "saving" | "failed">("idle");

  return (
    <section aria-labelledby="order-late" className="border-t p-4 @lg:px-6 @lg:py-5">
      <h3 id="order-late" className="text-base font-semibold">
        What would you like?
      </h3>
      <p className="text-muted-foreground">Keep waiting, or choose another way.</p>
      <RadioCards<LateChoice>
        aria-labelledby="order-late"
        value={choice}
        readOnly={state === "saving"}
        onValueChange={(next) => {
          setChoice(next);
          setState("idle");
        }}
        className="mt-3 @xl:grid-cols-3"
      >
        <RadioCard value="wait" title="Wait for it" description="You do nothing" />
        <RadioCard value="again" title="A new one" description={`Arrives ${day(order.replacementOn)}`} />
        <RadioCard value="money" title="Money back" description={total} />
      </RadioCards>
      <div className="mt-4 flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <p className={cn("min-w-0 flex-1 basis-60 text-pretty", state === "failed" ? "text-destructive" : "text-muted-foreground")} role={state === "failed" ? "alert" : undefined}>
          {state === "failed"
            ? "That did not work. Try again."
            : choice === "wait"
              ? order.refundOn
                ? `If it is not here by ${day(order.refundOn)}, we send all your money back without being asked.`
                : "You can come back here and choose another way at any time."
              : choice === "again"
                ? "It costs you nothing."
                : ["All of it, with the delivery.", order.refundNote].join(" ")}
        </p>
        {choice !== "wait" && (
          <Button
            loading={state === "saving"}
            onClick={async () => {
              if (state === "saving") return;
              setState("saving");
              try {
                await onSolve(choice);
              } catch {
                setState("failed");
              }
            }}
          >
            {choice === "again" ? "Send a new one" : `Get ${total} back`}
          </Button>
        )}
      </div>
    </section>
  );
}

function Place({ order, onChange }: { order: TrackedOrder; onChange: (place: string) => Promise<unknown> }) {
  const [place, setPlace] = useState(order.place);
  const [loaded, setLoaded] = useState(order.place);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "failed">("idle");
  const id = useId();
  // Another place from outside.
  if (loaded !== order.place) {
    setLoaded(order.place);
    if (place !== order.place) {
      setPlace(order.place);
      setState("idle");
    }
  }

  async function change(next: string) {
    setPlace(next);
    setState("saving");
    try {
      await onChange(next);
      setState("saved");
    } catch {
      setPlace(place);
      setState("failed");
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t p-4 @lg:px-6 @lg:py-5">
      <div>
        <p id={id} className="text-base font-semibold">
          If you are not home, leave it
        </p>
        <p role="status" className={cn(state === "failed" ? "text-destructive" : "text-muted-foreground")}>
          {state === "saved" ? "Saved. The driver knows." : state === "failed" ? "That did not save. Try again." : ""}
        </p>
      </div>
      {/* One change at a time, so an older answer never comes after a newer one. */}
      <Select value={place} readOnly={state === "saving"} onValueChange={(next) => next && next !== place && change(next)}>
        <SelectTrigger aria-labelledby={id} className="@md:w-60">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {order.places.map((name) => (
            <SelectItem key={name} value={name}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Line({ name, strong, children }: { name: string; strong?: boolean; children: ReactNode }) {
  return (
    <li className={cn("flex justify-between gap-4", strong ? "border-t pt-3 text-base font-semibold" : "text-muted-foreground")}>
      <span className="min-w-0 wrap-anywhere">{name}</span>
      <span className="shrink-0 text-foreground">{children}</span>
    </li>
  );
}

/** Writes "13:00" or the time in "2026-12-26T18:40", with or without seconds, and with a second time everything between the two. */
function writeTime(from: string, locale: string, to?: string) {
  const writer = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  const time = (text: string) => new Date(`2000-01-01T${text.match(/\d\d:\d\d/)?.[0] ?? "00:00"}:00Z`);
  // Servers and browsers do not always use the same kind of narrow space.
  return (to ? writer.formatRange(time(from), time(to)) : writer.format(time(from))).replace(/[\u2009\u202f]/g, " ");
}

function Loading() {
  return (
    <Card className="w-full max-w-2xl gap-0 p-0">
      <p role="status" className="sr-only">
        Looking for your parcel
      </p>
      <div aria-hidden="true" className="flex flex-col gap-3 p-5">
        <Skeleton className="w-20" />
        <Skeleton className="h-8 w-80 max-w-full" />
        <Skeleton className="w-52 max-w-full" />
        <Skeleton className="mt-6 h-14" />
      </div>
      <div aria-hidden="true" className="flex flex-col gap-3 border-t p-5">
        <Skeleton className="w-40" />
        <Skeleton className="w-56 max-w-full" />
      </div>
    </Card>
  );
}
