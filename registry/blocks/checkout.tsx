"use client";

import { type ComponentProps, type ReactNode, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { CardFields, type SavedCard } from "@/components/presets/card-fields";
import { CheckoutOrder } from "@/components/presets/checkout-order";
import { addUpOrder, type OrderCode, type OrderItem } from "@/components/presets/checkout-sums";
import { EmptyState } from "@/components/presets/empty-state";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { RadioCard, RadioCards } from "@/components/presets/radio-cards";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** A way to get the order. The price is with tax, in the smallest unit, such as cents. */
export interface Delivery {
  id: string;
  name: string;
  price: number;
  /** The first and the last day on which it can arrive, such as "2026-12-30". */
  from: string;
  to: string;
  /** Where and when people pick it up. With it, nobody has to write an address. */
  pickUp?: string;
}

const countries = ["Canada", "Germany", "United Kingdom", "United States"];

export interface Order {
  email: string;
  name: string;
  /** Empty when people pick it up. */
  address?: { street: string; city: string; zip: string; country: string };
  delivery: string;
  items: { id: string; count: number }[];
  code?: string;
  /** What people saw. Add it up again on your server, and refuse the order when the two differ. */
  total: number;
  /** The id of the card at your payment provider. */
  card: string;
}

export interface CheckoutProps {
  /** Leave it out while you load. */
  items?: OrderItem[];
  /** The ways to get the order. The first one is chosen. Leave it out while you load. */
  deliveries?: Delivery[];
  /** The tax inside the prices, in hundredths of a percent, so 8.25% is 825. */
  taxRate: number;
  /** Saves the card at your payment provider and gives back what it is called there. It gets the box with the card fields. Throw an error when the card is declined. */
  onSaveCard: (fields: HTMLElement) => Promise<SavedCard>;
  /** Charges the card and gives back the number of the order. Throw an error when it did not work. */
  onOrder: (order: Order) => Promise<{ number: string }>;
  /** Gives back null when the code does not work. Without it, nobody can add a code. */
  onCheckCode?: (code: string) => Promise<OrderCode | null>;
  /** Where people go from an empty order, and after paying. */
  shopHref: string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

type Values = Record<"email" | "name" | "street" | "city" | "zip" | "country", string>;

export function Checkout({
  items: ordered,
  deliveries,
  taxRate,
  onSaveCard,
  onOrder,
  onCheckCode,
  shopHref,
  currency = "USD",
  locale = "en-US",
  loading: waiting,
}: CheckoutProps) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [deliveryId, setDeliveryId] = useState<string>();
  const [code, setCode] = useState<OrderCode>();
  const [paying, setPaying] = useState(false);
  const [problem, setProblem] = useState<"card" | "order">();
  const [done, setDone] = useState<{ number: string; email: string; name: string; items: OrderItem[]; delivery: Delivery }>();
  /** True from pressing Pay until it failed. Nothing about the order may change in that time. */
  const sent = useRef(false);
  const card = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  const loading = !done && (waiting || !ordered || !deliveries);
  // After paying, the page keeps what was bought, also when your cart is empty by then.
  const items = done?.items ?? (ordered ?? []).map((item) => ({ ...item, count: counts[item.id] ?? item.count }));
  const delivery = done?.delivery ?? deliveries?.find(({ id }) => id === deliveryId) ?? deliveries?.[0];
  const isPickUp = Boolean(delivery?.pickUp);
  const sums = addUpOrder(items, delivery?.price ?? 0, code?.percent ?? 0, taxRate);
  const isEmpty = !loading && sums.count === 0;
  const money = moneyWriter(locale, currency);
  const day = dayWriter(locale, { month: "short", day: "numeric" });
  const when = ({ from, to }: Delivery) => (from === to ? day(from) : `${day(from)} to ${day(to)}`);

  async function pay({ email, name, street, city, zip, country }: Values) {
    if (sent.current || isEmpty || loading || !delivery || !card.current) return;
    sent.current = true;
    // The fields are locked while it is being paid, so the focus waits on the button.
    button.current?.focus();
    setPaying(true);
    setProblem(undefined);
    let step: "card" | "order" = "card";
    try {
      const saved = await onSaveCard(card.current);
      step = "order";
      const { number } = await onOrder({
        email,
        name,
        address: isPickUp ? undefined : { street, city, zip, country },
        delivery: delivery.id,
        items: items.filter(({ count }) => count > 0).map(({ id, count }) => ({ id, count })),
        code: code?.code,
        total: sums.total,
        card: saved.id,
      });
      setDone({ number, email, name, items, delivery });
    } catch {
      sent.current = false;
      // The fields open again first, because a locked field cannot have the focus.
      flushSync(() => {
        setProblem(step);
        setPaying(false);
      });
      if (step === "card") card.current?.querySelector("input")?.focus();
    }
    setPaying(false);
  }

  if (!loading && !paying && !done && items.length === 0) {
    return (
      <Card className="w-full max-w-5xl p-0">
        <EmptyState
          as="h2"
          title="Your order is empty"
          description="Choose something first. It waits here until you pay."
          action={
            <a href={shopHref} className={buttonVariants()}>
              Go to the shop
            </a>
          }
        />
      </Card>
    );
  }

  return (
    <div className="@container w-full max-w-5xl">
      <div className="grid gap-x-10 gap-y-8 @3xl:grid-cols-[1fr_20rem] @5xl:gap-x-12 @5xl:grid-cols-[1fr_22rem]">
        {done ? (
          <Done name={done.name} shopHref={shopHref}>
            {done.delivery.pickUp ? `Pick it up from ${day(done.delivery.from)}. ${done.delivery.pickUp}` : `It arrives ${when(done.delivery)}.`} We sent the receipt to <span className="text-foreground">{done.email}</span>.
          </Done>
        ) : (
          <Form<Values> className="flex min-w-0 flex-col gap-8 text-sm" onFormSubmit={pay}>
            <div inert={paying} className={cn("flex flex-col gap-10 transition-opacity motion-reduce:transition-none", paying && "opacity-50")}>
              <Part title="Contact">
                <TextField name="email" label="Email" type="email" autoComplete="email" missing="Enter your email. The receipt goes there." wrong="Enter a full email, like you@example.com." />
              </Part>
              <Part title="Delivery">
                {deliveries ? (
                  <RadioCards aria-label="Delivery" value={delivery?.id ?? ""} onValueChange={setDeliveryId} className="@xl:grid-cols-3 @3xl:grid-cols-1 @5xl:grid-cols-3">
                    {deliveries.map((option) => (
                      <RadioCard key={option.id} value={option.id} title={option.name} description={when(option)} aside={option.price ? money(option.price) : "Free"} />
                    ))}
                  </RadioCards>
                ) : (
                  <Skeleton className="h-18" />
                )}
                <h3 className="mt-3 text-base font-semibold">{isPickUp ? "Who picks it up" : "Address"}</h3>
                <TextField name="name" label="Full name" autoComplete="name" missing="Enter your name." />
                {/* What people typed stays, also when they look at picking it up and come back. */}
                <Fold open={!isPickUp}>
                  <div className="grid gap-x-3 gap-y-5 @md:grid-cols-[1fr_9rem]">
                    <TextField name="street" label="Street and number" autoComplete="address-line1" missing="Enter the street and the number." disabled={isPickUp} className="@md:col-span-2" />
                    <TextField name="city" label="City" autoComplete="address-level2" missing="Enter the city." disabled={isPickUp} />
                    <TextField name="zip" label="Postal code" autoComplete="postal-code" missing="Enter the code." disabled={isPickUp} />
                    <Field name="country" disabled={isPickUp} className="@md:col-span-2">
                      <FieldLabel>Country</FieldLabel>
                      <Select defaultValue="United States">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country} value={country}>
                              {country}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </div>
                </Fold>
                <Fold open={isPickUp}>
                  <p className="text-pretty text-muted-foreground">{delivery?.pickUp ?? deliveries?.find(({ pickUp }) => pickUp)?.pickUp}</p>
                </Fold>
              </Part>
              <Part title="Payment">
                {/* The card fields belong to your payment provider. See card-fields.tsx. */}
                <CardFields ref={card} />
              </Part>
            </div>
            <div className="flex flex-col gap-3">
              {problem && (
                <p role="alert" className="text-pretty text-destructive">
                  {problem === "card" ? "The bank declined this card. Check the numbers or use another one." : "The order did not go through. Everything you typed is still here. Try again."}
                </p>
              )}
              <Button ref={button} type="submit" size="lg" loading={paying} disabled={isEmpty || loading || !delivery} focusableWhenDisabled className="w-full">
                <span>
                  Pay {!loading && !isEmpty && <AnimatedCounter value={sums.total / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} />}
                </span>
              </Button>
              <p role="status" className="text-center text-muted-foreground empty:hidden">
                {isEmpty ? "Your order is empty. Add something back to pay." : !loading && !delivery && "We cannot deliver this right now."}
              </p>
            </div>
          </Form>
        )}
        <CheckoutOrder
          title={done ? `Order ${done.number}` : "Your order"}
          items={items}
          sums={sums}
          deliveryName={isPickUp ? "Pick up" : `${delivery?.name ?? ""} delivery`.trim()}
          code={code}
          loading={loading}
          locked={paying || Boolean(done)}
          onCount={(id, count) => setCounts((all) => ({ ...all, [id]: count }))}
          onCode={
            onCheckCode &&
            (async (text) => {
              const found = await onCheckCode(text);
              // An answer that comes after pressing Pay must not change what people pay.
              if (found && !sent.current) setCode(found);
              return Boolean(found);
            })
          }
          onRemoveCode={() => setCode(undefined)}
          money={money}
          currency={currency}
          locale={locale}
        />
      </div>
    </div>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-5">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

function TextField({ name, label, missing, wrong, disabled, className, ...props }: { name: keyof Values; label: string; missing: string; wrong?: string; className?: string } & Pick<ComponentProps<"input">, "type" | "autoComplete" | "disabled">) {
  return (
    <Field name={name} disabled={disabled} className={className}>
      <FieldLabel>{label}</FieldLabel>
      <Input required {...props} />
      <FieldError match="valueMissing">{missing}</FieldError>
      {wrong && <FieldError match="typeMismatch">{wrong}</FieldError>}
    </Field>
  );
}

/** Closes to nothing. Its fields stay on the page, but nobody can reach them. The margin takes back the space between two parts. */
function Fold({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={cn(
        "-mx-1 grid transition-[grid-template-rows,margin,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "-mt-5 grid-rows-[0fr] opacity-0",
      )}
    >
      <div className="min-h-0 min-w-0 overflow-hidden px-1">{children}</div>
    </div>
  );
}

function Done({ name, shopHref, children }: { name: string; shopHref: string; children: ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null);
  // The form is gone, so the keyboard and screen readers go on from here.
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: "nearest" });
  }, []);
  return (
    <div className="flex flex-col items-start self-center text-sm transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-3 starting:opacity-0">
      <svg viewBox="0 0 48 48" className="size-16 rounded-full bg-green-soft p-2 text-green-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path
          d="m15.5 24.5 6 6L33 18.5"
          pathLength="1"
          strokeDasharray="1"
          className="transition-[stroke-dashoffset] delay-200 duration-400 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]"
        />
      </svg>
      <h2 ref={title} tabIndex={-1} className="mt-6 text-3xl font-semibold tracking-tight text-balance outline-none">
        Thank you, {name.trim().split(/\s+/)[0]}
      </h2>
      <p className="mt-3 max-w-md text-base text-pretty wrap-anywhere text-muted-foreground">{children}</p>
      <a href={shopHref} className={cn(buttonVariants({ variant: "secondary" }), "mt-8")}>
        Back to the shop
      </a>
    </div>
  );
}
