"use client";

import { type ReactNode, useRef, useState } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import type { OrderCode, OrderItem, OrderSums } from "@/components/presets/checkout-sums";
import { Field, FieldError, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { QuantityStepper } from "@/components/presets/quantity-stepper";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface CheckoutOrderProps {
  title: string;
  items: OrderItem[];
  sums: OrderSums;
  deliveryName: string;
  code?: OrderCode;
  loading?: boolean;
  /** Nothing can change any more, because it is being paid or is paid. */
  locked: boolean;
  onCount: (id: string, count: number) => void;
  /** Returns false when the code does not work. Without it, nobody can add a code. */
  onCode?: (code: string) => Promise<boolean>;
  onRemoveCode: () => void;
  money: (amount: number) => string;
  currency: string;
  locale: string;
}

/** The order beside the form. On a phone it is one line with the total, and opens when people press it. */
export function CheckoutOrder({ title, items, sums, deliveryName, code, loading, locked, onCount, onCode, onRemoveCode, money, currency, locale }: CheckoutOrderProps) {
  const [open, setOpen] = useState(false);
  const total = <AnimatedCounter value={sums.total / unitOf(currency)} format={{ style: "currency", currency }} locale={locale} />;

  return (
    <Card className="gap-0 self-start p-0 text-sm @max-3xl:order-first @3xl:sticky @3xl:top-[calc(var(--header-height,0px)+1.5rem)]">
      <h2 className="p-5 pb-0 text-lg font-semibold @max-3xl:hidden">{title}</h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="checkout-order"
        onClick={() => setOpen(!open)}
        className="flex h-12 cursor-pointer items-center gap-2 rounded-lg px-4 text-left font-semibold outline-ring focus-visible:outline-2 @3xl:hidden"
      >
        {title}
        <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
        <span className="ml-auto tabular-nums">{loading ? <Skeleton className="w-16" /> : total}</span>
      </button>
      <div
        id="checkout-order"
        className={cn(
          "grid grid-rows-[1fr] transition-[grid-template-rows,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          !open && "@max-3xl:invisible @max-3xl:grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {loading ? (
            <div role="status" className="flex flex-col gap-5 p-4 @3xl:p-5">
              <span className="sr-only">Loading your order</span>
              {["one", "two", "three"].map((key) => (
                <div key={key} className="flex items-center gap-4">
                  <Skeleton className="size-14 shrink-0" />
                  <Skeleton className="w-full" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <ul className="flex flex-col gap-5 p-4 @max-3xl:pt-2 @3xl:p-5">
                {items.map((item) => (
                  <Item key={item.id} item={item} locked={locked} money={money} onCount={(count) => onCount(item.id, count)} />
                ))}
              </ul>
              <div className="flex flex-col gap-3 border-t p-4 tabular-nums @3xl:p-5">
                <Line name="Goods">{money(sums.goods)}</Line>
                <Code code={code} discount={money(sums.discount && -sums.discount)} locked={locked} onCode={onCode} onRemove={onRemoveCode} />
                <Line name={deliveryName}>{sums.delivery ? money(sums.delivery) : "Free"}</Line>
                <div className="mt-1 flex items-baseline justify-between gap-4 border-t pt-4">
                  <p>
                    <span className="block text-base font-semibold">Total</span>
                    <span className="text-muted-foreground">Includes {money(sums.tax)} tax</span>
                  </p>
                  <p className="text-2xl font-semibold tracking-tight">{total}</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

function Line({ name, children }: { name: ReactNode; children: ReactNode }) {
  return (
    <p className="flex justify-between gap-4">
      <span className="min-w-0 text-muted-foreground wrap-anywhere">{name}</span>
      <span className="shrink-0">{children}</span>
    </p>
  );
}

function Item({ item, locked, money, onCount }: { item: OrderItem; locked: boolean; money: (amount: number) => string; onCount: (count: number) => void }) {
  const { name, detail, price, count, most, src } = item;
  if (locked && count === 0) return null;
  return (
    <li className="grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-2.5">
      <span
        aria-hidden="true"
        className={cn("size-14 rounded-lg bg-orange-soft bg-cover in-[li:nth-child(3n+2)]:bg-blue-soft in-[li:nth-child(3n)]:bg-green-soft bg-center transition-opacity motion-reduce:transition-none", count === 0 && "opacity-40")}
        style={{ backgroundImage: src && `url("${src}")` }}
      />
      <div className={cn("min-w-0 transition-opacity motion-reduce:transition-none", count === 0 && "text-muted-foreground")}>
        <p className="font-semibold wrap-anywhere">{name}</p>
        {detail && <p className="text-muted-foreground">{detail}</p>}
        {/* An item at zero stays here, so taking it out by accident is one press to fix. */}
        {locked ? (
          <p className="text-muted-foreground">{count} ordered</p>
        ) : (
          <QuantityStepper aria-label={name} value={count} max={most} onValueChange={onCount} label="Add back" className="mt-2.5" />
        )}
      </div>
      <p className="text-right tabular-nums">{money(price * count)}</p>
    </li>
  );
}

function Code({ code, discount, locked, onCode, onRemove }: { code?: OrderCode; discount: string; locked: boolean; onCode?: (code: string) => Promise<boolean>; onRemove: () => void }) {
  const [asking, setAsking] = useState(false);
  const [checking, setChecking] = useState(false);
  const [problem, setProblem] = useState("");
  const box = useRef<HTMLDivElement>(null);
  /** The control that was pressed goes away, so the keyboard goes on with the one that takes its place. */
  const goOn = () => requestAnimationFrame(() => box.current?.querySelector<HTMLElement>("input, button")?.focus());

  if (!code && (locked || !onCode)) return null;
  return (
    <div ref={box}>
      {code ? (
        <div className="flex justify-between gap-4">
          <span role="status" className="min-w-0 text-muted-foreground wrap-anywhere">
            {code.code}, {code.percent}% off
          </span>
          <span className="flex shrink-0 items-center gap-2">
            {!locked && (
              <button
                type="button"
                onClick={() => {
                  onRemove();
                  goOn();
                }}
                className="cursor-pointer rounded-sm py-0.5 text-muted-foreground underline decoration-foreground/30 underline-offset-4 outline-ring hover:text-foreground focus-visible:outline-2"
              >
                Remove<span className="sr-only"> code {code.code}</span>
              </button>
            )}
            <span className="text-green-ink">{discount}</span>
          </span>
        </div>
      ) : asking ? (
        <Form<{ code: string }>
          errors={problem ? { code: problem } : {}}
          onFormSubmit={async ({ code: text }) => {
            if (checking) return;
            setChecking(true);
            setProblem("");
            const works = await onCode?.(text.trim()).catch(() => undefined);
            setChecking(false);
            if (works) {
              setAsking(false);
              goOn();
            } else setProblem(works === undefined ? "We could not check it. Try again." : "This code does not work.");
          }}
        >
          <Field name="code">
            <div className="flex w-full gap-2">
              <Input aria-label="Code" required onValueChange={() => setProblem("")} autoComplete="off" autoCapitalize="characters" spellCheck={false} />
              <Button type="submit" variant="secondary" loading={checking}>
                Use
              </Button>
            </div>
            <FieldError match="valueMissing">Enter a code.</FieldError>
            <FieldError match={Boolean(problem)}>{problem}</FieldError>
          </Field>
        </Form>
      ) : (
        <button
          type="button"
          onClick={() => {
            setAsking(true);
            goOn();
          }}
          className="cursor-pointer rounded-sm py-0.5 underline decoration-foreground/30 underline-offset-4 outline-ring hover:decoration-foreground focus-visible:outline-2"
        >
          Add a code
        </button>
      )}
    </div>
  );
}
