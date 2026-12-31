"use client";

import { type ReactNode, type RefObject, useRef, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { dayWriter, moneyWriter, sum, taxOn } from "@/components/presets/billing-money";
import { type Invoice, Invoices } from "@/components/presets/billing-overview-invoices";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { Card } from "@/components/presets/card";
import { CardFields, CardPicture, type SavedCard } from "@/components/presets/card-fields";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/presets/dialog";
import { EmptyState } from "@/components/presets/empty-state";
import { Form } from "@/components/presets/field";
import { Skeleton } from "@/components/presets/skeleton";

export interface BillingPlan {
  name: string;
  /** Such as "Paid every month". */
  note: string;
  /** Where people change it. */
  href: string;
}

/** Something on the next bill. The amount is count times price. */
export interface BillingLine {
  label: string;
  /** The logo of what it was used for. */
  icon?: ReactNode;
  count?: number;
  /** In the smallest unit, such as cents. */
  price: number;
}

export interface NextPayment {
  day: string;
  lines: BillingLine[];
}

/** Why the last payment failed, and what happens when nobody does anything. */
export interface PaymentProblem {
  invoice: string;
  reason: string;
  retryOn: string;
  stopsOn: string;
}

export interface BillingOverviewProps {
  /** Leave out plan, next, card or invoices while you load. */
  plan?: BillingPlan;
  /** null when nothing will be charged, such as on a free plan. */
  next?: NextPayment | null;
  /** In hundredths of a percent, so 19% is 1900. */
  taxRate: number;
  taxName?: string;
  /** null when there is no card yet. */
  card?: SavedCard | null;
  /** The newest first. */
  invoices?: Invoice[];
  /** Leave it out when the last payment worked. */
  problem?: PaymentProblem | null;
  /** Pays an open invoice. Throw an error when the card is declined. */
  onPay: (invoice: string, card: SavedCard) => Promise<unknown>;
  /** Saves the card at your payment provider and gives back what it is called there. It gets the box with the card fields. Throw an error when the card is declined. */
  onSaveCard: (fields: HTMLElement) => Promise<SavedCard>;
  /** Called with the new card after your payment provider saved it. */
  onCardChange?: (card: SavedCard) => void;
  currency?: string;
  locale?: string;
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
}

export function BillingOverview({
  plan,
  next,
  taxRate,
  taxName = "VAT",
  card: firstCard,
  invoices,
  problem,
  onPay,
  onSaveCard,
  onCardChange,
  currency = "USD",
  locale = "en-US",
  loading,
  failed,
  onRetry,
}: BillingOverviewProps) {
  const [changed, setChanged] = useState<SavedCard>();
  // Another card from outside counts more than the one that was added here.
  const [loadedCard, setLoadedCard] = useState(firstCard?.id);
  if (loadedCard !== firstCard?.id) {
    setLoadedCard(firstCard?.id);
    if (changed?.id !== firstCard?.id) setChanged(undefined);
  }
  const card = changed ?? firstCard;
  /** The invoice that was just paid here. */
  const [paid, setPaid] = useState<{ invoice: string; card: SavedCard }>();
  const [seen, setSeen] = useState(false);
  const [paying, setPaying] = useState(false);
  /** The card that was tried here and did not work. */
  const [declined, setDeclined] = useState<string>();
  const [asking, setAsking] = useState(false);
  const message = useRef<HTMLDivElement>(null);
  /** The card is on its way to the provider, so the question cannot close. */
  const savingCard = useRef(false);
  const cardButton = useRef<HTMLButtonElement>(null);

  const money = moneyWriter(locale, currency);
  const day = dayWriter(locale);
  const month = dayWriter(locale, { month: "short", year: "numeric" });
  const isOpen = Boolean(problem) && paid?.invoice !== problem?.invoice;
  const list = (invoices ?? []).map((invoice) => (invoice.number === paid?.invoice ? { ...invoice, status: "paid" as const } : invoice));
  const owed = invoices?.find(({ number }) => number === problem?.invoice)?.amount ?? 0;
  const lines = next?.lines.map(({ label, icon, count, price }) => ({ label, icon, detail: count === undefined ? "" : `${new Intl.NumberFormat(locale).format(count)} × ${money(price)}`, amount: (count ?? 1) * price })) ?? [];
  const before = sum(lines.map(({ amount }) => amount));
  const tax = taxOn(before, taxRate);

  async function pay(using: SavedCard) {
    if (!problem || paying) return;
    setPaying(true);
    try {
      await onPay(problem.invoice, using);
      setPaid({ invoice: problem.invoice, card: using });
      // The buttons are gone, so the keyboard goes on from the message.
      message.current?.focus();
    } catch {
      setDeclined(using.last4);
    }
    setPaying(false);
  }

  async function changeCard(box: HTMLElement) {
    savingCard.current = true;
    try {
      const saved = await onSaveCard(box);
      setChanged(saved);
      onCardChange?.(saved);
      setAsking(false);
      if (isOpen) pay(saved);
    } finally {
      savingCard.current = false;
    }
  }

  if (loading) return <Loading />;
  if (failed) {
    return (
      <Card className="w-full max-w-3xl p-0">
        <EmptyState
          kind="error"
          as="h2"
          title="Your bills did not load"
          description="Nothing changed on your plan or your card."
          action={onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
        />
      </Card>
    );
  }

  if (!plan || next === undefined || firstCard === undefined || !invoices) return <Loading />;

  return (
    <Card className="@container w-full max-w-3xl gap-0 p-0 text-sm">
      <h2 className="px-4 pt-4 text-base font-semibold">Billing</h2>

      {problem && (
        <div ref={message} tabIndex={-1} className="rounded-lg px-4 outline-none">
          {isOpen ? (
            <Alert
              type="error"
              className="mt-5"
              title={`Payment of ${money(owed)} failed`}
              action={
                <>
                  <Button size="sm" className="@max-lg:flex-1" loading={paying} onClick={() => setAsking(true)}>
                    Use another card
                  </Button>
                  {card && (
                    <Button size="sm" variant="secondary" className="@max-lg:flex-1" disabled={paying} focusableWhenDisabled onClick={() => pay(card)}>
                      Retry
                    </Button>
                  )}
                </>
              }
            >
              {declined ? `The card ending in ${declined} was declined. ` : `${problem.reason} `}
              We’ll retry on {day(problem.retryOn)}. Your workspace stays active until {day(problem.stopsOn)}.
            </Alert>
          ) : (
            <Alert type="success" className="mt-5" title={`Payment of ${money(owed)} succeeded`} closable open={!seen} onOpenChange={() => setSeen(true)}>
              Charged to the card ending in {paid?.card.last4}. It’s now your default payment method.
            </Alert>
          )}
        </div>
      )}

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] border-t @2xl:grid-cols-[1.25fr_1fr]">
        <section aria-labelledby="billing-next" className="p-4">
          <h3 id="billing-next" className="text-muted-foreground">
            Next invoice
          </h3>
          {next ? (
            <>
              <p className="mt-1 text-2xl font-semibold tracking-tight wrap-anywhere tabular-nums">{money(before + tax)}</p>
              <p className="mt-0.5 text-muted-foreground">Due {day(next.day)}</p>
              <dl className="mt-4 flex flex-col gap-2 border-t pt-4">
                {[...lines, { label: `${taxName} ${new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(taxRate / 10_000)}`, icon: undefined, detail: "", amount: tax }].map(
                  ({ label, icon, detail, amount }) => (
                    <div key={label} className="flex items-baseline gap-2">
                      <dt className="min-w-0 flex-1 text-pretty">
                        {icon && <span aria-hidden="true" className="mr-2 inline-block align-[-0.2em] [&_svg]:size-4">{icon}</span>}
                        {label}
                        {detail && <span className="ml-2 text-muted-foreground tabular-nums">{detail}</span>}
                      </dt>
                      <dd className="tabular-nums">{money(amount)}</dd>
                    </div>
                  ),
                )}
              </dl>
            </>
          ) : (
            <>
              <p className="mt-1 text-2xl font-semibold tracking-tight wrap-anywhere">Nothing</p>
              <p className="mt-1 text-pretty text-muted-foreground">{plan.name} costs {money(0)}. We will not charge you.</p>
            </>
          )}
        </section>

        <div className="flex flex-col divide-y @max-2xl:border-t @2xl:border-l">
          <section aria-labelledby="billing-plan" className="flex flex-1 items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <h3 id="billing-plan" className="text-muted-foreground">
                Plan
              </h3>
              <p className="mt-1 font-medium wrap-anywhere">{plan.name}</p>
              <p className="text-muted-foreground">{plan.note}</p>
            </div>
            <a href={plan.href} className={buttonVariants({ variant: "secondary", size: "sm" })}>
              Change<span className="sr-only"> plan</span>
            </a>
          </section>
          <section aria-labelledby="billing-card" className="flex flex-1 items-center gap-4 p-4">
            <div className="min-w-0 flex-1">
              <h3 id="billing-card" className="text-muted-foreground">
                Payment method
              </h3>
              {card ? (
                <div key={card.id} className="mt-2 flex items-center gap-3 transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-2 starting:opacity-0">
                  {card.logo ? (
                    <span aria-hidden="true" className="grid h-7 w-10 shrink-0 place-items-center rounded-md border bg-white [&_svg]:size-7">{card.logo}</span>
                  ) : (
                    <CardPicture declined={isOpen && (!changed || declined === card.last4)} className="h-6 w-9.5" />
                  )}
                  <div className="min-w-0">
                    <p className="font-medium">
                      <span className="sr-only">Card ending in </span>
                      <span aria-hidden="true">•••• </span>
                      {card.last4}
                    </p>
                    <p className="whitespace-nowrap text-muted-foreground">Expires {month(card.expires + "-01")}</p>
                  </div>
                </div>
              ) : (
                <p className="mt-1.5">No card yet</p>
              )}
            </div>
            <Button ref={cardButton} variant="secondary" size="sm" disabled={paying} focusableWhenDisabled onClick={() => setAsking(true)}>
              {card ? "Update" : "Add"}
              <span className="sr-only"> card</span>
            </Button>
          </section>
        </div>
      </div>

      <section aria-labelledby="billing-invoices" className="border-t">
        <h3 id="billing-invoices" className="border-b px-4 py-3 text-sm font-semibold">
          Invoices
        </h3>
        {list.length > 0 ? (
          <Invoices list={list} money={money} locale={locale} />
        ) : (
          <EmptyState art={null} as="p" className="py-10" title="No invoices yet" description={next ? `The first one comes on ${day(next.day)}.` : "They show up here when you pay for something."} />
        )}
      </section>

      <Dialog open={asking} onOpenChange={(open) => !savingCard.current && setAsking(open)}>
        <CardDialog amount={isOpen ? money(owed) : undefined} back={isOpen ? message : cardButton} onSave={changeCard} />
      </Dialog>
    </Card>
  );
}

function CardDialog({ amount, back, onSave }: { amount?: string; back: RefObject<HTMLElement | null>; onSave: (box: HTMLElement) => Promise<unknown> }) {
  const [state, setState] = useState<"idle" | "saving" | "declined">("idle");
  const fields = useRef<HTMLDivElement>(null);

  async function save() {
    if (!fields.current || state === "saving") return;
    setState("saving");
    try {
      await onSave(fields.current);
    } catch {
      setState("declined");
    }
  }

  return (
    <DialogContent finalFocus={back}>
      <DialogHeader>
        <DialogTitle>{amount ? "Update payment method" : "Card"}</DialogTitle>
        <DialogDescription>{amount ? `We’ll charge ${amount} now and use this card for future invoices.` : "We use it for your next payment. Nothing is charged now."}</DialogDescription>
      </DialogHeader>
      <Form className="flex flex-col gap-6" onFormSubmit={save}>
        <CardFields ref={fields} />
        {state === "declined" && (
          <p role="alert" className="text-sm text-destructive">
            The bank declined this card. Check the numbers or use another one.
          </p>
        )}
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" disabled={state === "saving"} />}>Cancel</DialogClose>
          <Button type="submit" loading={state === "saving"}>
            {amount ? `Pay ${amount}` : "Save card"}
          </Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  );
}

function Loading() {
  return (
    <Card className="@container w-full max-w-3xl gap-0 p-0 text-sm">
      <h2 className="px-4 py-4 text-lg font-semibold @lg:px-5">Billing</h2>
      <p role="status" className="sr-only">
        Loading your bills
      </p>
      <div aria-hidden="true" className="grid gap-3 px-4 pb-5 @lg:px-5 @2xl:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
          <Skeleton className="w-24" />
          <Skeleton className="h-8 w-36" />
          <Skeleton className="mt-6 w-full" />
          <Skeleton className="w-full" />
          <Skeleton className="w-full" />
        </div>
        <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
          <Skeleton className="w-16" />
          <Skeleton className="w-32" />
          <Skeleton className="mt-8 w-16" />
          <Skeleton className="h-8 w-40" />
        </div>
      </div>
      <div aria-hidden="true" className="divide-y border-t">
        {[36, 44, 40].map((width) => (
          <div key={width} className="flex h-11 items-center justify-between px-4 @lg:px-5">
            <Skeleton style={{ width: `${width}%` }} />
            <Skeleton className="w-16" />
          </div>
        ))}
      </div>
    </Card>
  );
}
