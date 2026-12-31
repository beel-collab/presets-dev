"use client";

import { type ReactNode, useRef, useState } from "react";
import { type Account, type Helpers, judgeAccount, type Level, type Reason } from "@/components/presets/account-health-reasons";
import { AccountDetail, type Handled } from "@/components/presets/account-health-detail";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/presets/drawer";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { Sparkline } from "@/components/presets/sparkline";
import { cn } from "@/lib/utils";

const groups: { level: Level; title: string; look: "destructive" | "yellow" }[] = [
  { level: "leaving", title: "Likely to leave", look: "destructive" },
  { level: "watch", title: "Worth a look", look: "yellow" },
];
/** How many rows a group starts with. */
const few = 6;

/** What somebody did about a customer. */
export interface AccountAction {
  kind: "done" | "later";
  /** The day the customer comes back, only with "later". */
  until?: string;
  /** What people wrote, or left as it was. */
  message: string;
}

export interface AccountHealthProps {
  title?: string;
  /** Leave it out while you load. */
  accounts?: Account[];
  /** The day of today, such as "2026-12-23". Everything about time comes from it. */
  today: string;
  /** Your name, for the end of the message. */
  sender: string;
  /** What is counted each week, such as "Orders". */
  unit: string;
  /** How many weeks to look back, such as [12, 26]. People switch between them, and it starts with the first. Without it, all weeks count. */
  periods?: number[];
  format?: Intl.NumberFormatOptions;
  /** Saves what people did. The action is null when they undo it. Throw an error when it did not work. */
  onAction: (accountId: string, action: AccountAction | null) => Promise<unknown>;
  /** Shows gray shapes, also when the customers are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

interface Judged {
  account: Account;
  reasons: Reason[];
  level: Level;
  weight: number;
}

export function AccountHealth({
  title = "Income that may leave",
  accounts,
  today,
  sender,
  unit,
  periods = [],
  format = { style: "currency", currency: "USD", maximumFractionDigits: 0 },
  onAction,
  loading,
  failed,
  onRetry,
  locale = "en-US",
}: AccountHealthProps) {
  const [handled, setHandled] = useState<Record<string, Handled | undefined>>({});
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [messages, setMessages] = useState<Record<string, string | undefined>>({});
  const [chosen, setChosen] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const [long, setLong] = useState<Record<string, boolean>>({});
  const [news, setNews] = useState("");
  const [period, setPeriod] = useState(periods[0]);
  const server = useRef<Record<string, { press: number; saved?: Handled; queue: Promise<unknown> }>>({});
  const card = useRef<HTMLDivElement>(null);

  if (loading || failed || !accounts?.length) return <Without title={title} loading={loading || (!accounts && !failed)} failed={failed} onRetry={onRetry} />;

  const count = new Intl.NumberFormat(locale).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const money = new Intl.NumberFormat(locale, format).format;
  const day = (date: string) => new Date(date).toLocaleDateString(locale, { month: "short", day: "numeric", timeZone: "UTC" });
  const helpers: Helpers = { today, count, day, percent: (share) => percent(Math.round(share * 100) / 100) };

  const judgeAll = (weeks?: number): Judged[] =>
    accounts.map((one) => {
      const account = weeks ? { ...one, use: one.use.slice(-weeks) } : one;
      return { account, ...judgeAccount(account, helpers) };
    });
  const all = judgeAll(period);
  // The most money first. A customer keeps this place until somebody took care of it.
  const open = all.filter(({ level, account }) => level !== "fine" && !handled[account.id]).sort((a, b) => Number(b.level === "leaving") - Number(a.level === "leaving") || b.account.monthly - a.account.monthly);
  const done = all.filter(({ account }) => handled[account.id]);
  const fine = all.filter(({ level, account }) => level === "fine" && !handled[account.id]);
  const leaving = open.filter(({ level }) => level === "leaving");
  const sumOf = (list: Judged[]) => list.reduce((total, { account }) => total + account.monthly, 0);
  const current = all.find(({ account }) => account.id === chosen) ?? open[0];

  const isNarrow = () => (card.current?.offsetWidth ?? 0) < 768;
  const rowOf = (id?: string) => (id ? card.current?.querySelector<HTMLElement>(`[data-account="${CSS.escape(id)}"]`) : null);

  /** Where the keyboard goes when the button that was pressed is gone. */
  const focusName = (box: Element | null) => box?.querySelector<HTMLElement>("[data-account-name]")?.focus();

  function lookBack(weeks: number) {
    setPeriod(weeks);
    const found = judgeAll(weeks).filter(({ level, account }) => level !== "fine" && !handled[account.id]);
    setNews(`Last ${count(weeks)} weeks. Customers to look at: ${count(found.length)} of ${count(accounts?.length ?? 0)}.`);
  }

  function choose(id: string) {
    setChosen(id);
    if (isNarrow()) setIsOpen(true);
  }

  /** Shows a change at once and saves it. When that fails it goes back to what the server has, unless people changed it again. */
  function send({ id, name }: Account, next: Handled | undefined, action: AccountAction | null) {
    const own = (server.current[id] ??= { press: 0, queue: Promise.resolve() });
    const press = ++own.press;
    setHandled((now) => ({ ...now, [id]: next }));
    setErrors((now) => ({ ...now, [id]: undefined }));
    // One after the other, so the server gets them in the order people pressed.
    own.queue = own.queue
      .then(() => onAction(id, action))
      .then(
        () => {
          own.saved = next;
        },
        () => {
          if (own.press !== press) return;
          setHandled((now) => ({ ...now, [id]: own.saved }));
          setErrors((now) => ({ ...now, [id]: "This was not saved. Try again." }));
          setNews(`${name} was not saved.`);
        },
      );
  }

  function handle({ account }: Judged, kind: Handled["kind"]) {
    const until = kind === "later" ? new Date(Date.parse(today) + 7 * 86_400_000).toISOString().slice(0, 10) : undefined;
    const place = open.findIndex((one) => one.account.id === account.id);
    const next = open[place + 1] ?? open[place - 1];
    setChosen(next?.account.id ?? account.id);
    setIsOpen(false);
    setNews(`${account.name} is taken care of. ${next ? `Next: ${next.account.name}` : "That was the last one."}`);
    if (!isNarrow()) focusName(card.current);
    send(account, { kind, until }, { kind, until, message: messageOf(account) });
  }

  function undo({ account }: Judged) {
    setNews(`${account.name} is back in the list.`);
    // The button goes away with the press.
    focusName(isOpen ? document.querySelector("[data-slot=drawer-content]") : card.current);
    send(account, undefined, null);
  }

  const messageOf = (account: Account) => {
    const reason = all.find((one) => one.account.id === account.id)?.reasons[0];
    return messages[account.id] ?? (reason ? `Hello ${account.contact.name.split(" ")[0]},\n\n${reason.message}\n\n${sender}` : "");
  };
  const detail = current && (
    <AccountDetail
      account={current.account}
      reasons={current.reasons}
      helpers={helpers}
      money={money}
      unit={unit}
      locale={locale}
      message={messageOf(current.account)}
      onMessageChange={(message) => setMessages((now) => ({ ...now, [current.account.id]: message }))}
      handled={handled[current.account.id]}
      error={errors[current.account.id]}
      onHandle={(kind) => handle(current, kind)}
      onUndo={() => undo(current)}
    />
  );

  function group(id: string, name: string, look: "destructive" | "yellow" | "green", list: Judged[], startsWith = few) {
    if (list.length === 0) return null;
    const shown = long[id] ? list : list.slice(0, startsWith);
    return (
      <section key={id} aria-label={name}>
        <h3 className={cn("flex h-9 items-center gap-2 px-3 text-sm font-semibold tabular-nums", shown.length === 0 && "sr-only")}>
          {name}
          <Badge variant={look}>{count(list.length)}</Badge>
          <span className="ml-auto font-normal text-muted-foreground">{money(sumOf(list))}</span>
        </h3>
        <ul>
          {shown.map(({ account, reasons }) => {
            const isCurrent = account.id === current?.account.id;
            const state = handled[account.id];
            const more = reasons.length - 1;
            return (
              <li key={account.id}>
                <button
                  type="button"
                  data-account={account.id}
                  aria-current={isCurrent || undefined}
                  onClick={() => choose(account.id)}
                  className={cn(
                    "grid w-full cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg @md:grid-cols-[auto_minmax(0,1fr)_4rem_minmax(4.5rem,auto)] px-3 py-2.5 text-left text-sm outline-ring transition-[background-color,opacity] duration-200 hover:bg-accent focus-visible:outline-2 starting:opacity-0 motion-reduce:transition-none",
                    isCurrent && "@3xl:bg-muted",
                  )}
                >
                  <Avatar name={account.name} aria-hidden="true" className="row-span-2 rounded-md" />
                  <span className="truncate font-medium">{account.name}</span>
                  {/* The reason says the same in words. */}
                  <Sparkline values={account.use} last className="h-6 w-full text-muted-foreground @max-md:hidden" />
                  <span className="text-right font-medium tabular-nums">{money(account.monthly)}</span>
                  <span className="col-span-2 line-clamp-2 text-pretty text-muted-foreground">
                    {state ? (state.kind === "done" ? "Done today" : `Comes back on ${state.until && day(state.until)}`) : errors[account.id] ? "Not saved" : (reasons[0]?.text ?? "Nothing unusual")}
                    {!state && !errors[account.id] && more > 0 && `, and ${count(more)} more`}
                  </span>
                  <span className="self-start text-right text-muted-foreground tabular-nums @max-md:hidden">
                    <span className="sr-only">Contract ends on </span> {day(account.renews)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {list.length > startsWith && (
          <Button variant="ghost" size="sm" className="text-muted-foreground @max-xs:px-2" aria-expanded={Boolean(long[id])} onClick={() => setLong({ ...long, [id]: !long[id] })}>
            {long[id] ? "Show fewer" : startsWith ? `Show ${count(list.length - startsWith)} more` : `Show ${count(list.length)} without a reason to leave`}
            <svg viewBox="0 0 24 24" className={cn("transition-[rotate] duration-200 motion-reduce:transition-none", long[id] && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </Button>
        )}
      </section>
    );
  }

  return (
    <Card ref={card} className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <div className="p-4 @lg:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <div>
            <h2 className="text-sm text-muted-foreground">{title}</h2>
            <p className="mt-1 text-4xl leading-11 font-semibold tracking-tight">
              <AnimatedCounter value={sumOf(leaving)} format={format} locale={locale} />
              <span className="ml-2 text-lg tracking-normal text-muted-foreground">a month</span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {leaving.length === 0 ? "Nobody is likely to leave, or somebody took care of them." : `${count(leaving.length)} of ${count(accounts.length)} customers ${leaving.length === 1 ? "is" : "are"} likely to leave.`}
            </p>
          </div>
          {periods.length > 1 && (
            <SegmentedControl aria-label="How far to look back" options={periods.map((weeks) => ({ value: String(weeks), label: `${count(weeks)} weeks` }))} value={String(period)} onValueChange={(weeks) => lookBack(Number(weeks))} />
          )}
        </div>
        <p role="status" className="sr-only">
          {news}
        </p>
      </div>
      <div className="grid border-t @3xl:grid-cols-[23rem_minmax(0,1fr)] @4xl:grid-cols-[27rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-3 p-2 @lg:p-3">
          {groups.map(({ level, title: name, look }) => group(level, name, look, open.filter((one) => one.level === level)))}
          {group("done", "Taken care of", "green", done)}
          {group("fine", "Fine", "green", fine, open.length || done.length ? 0 : few)}
        </div>
        <div className="border-l p-5 @max-3xl:hidden">{detail ?? <EmptyState title="Everybody is fine" description="Choose a customer to see the numbers." as="h3" />}</div>
      </div>

      <Drawer open={isOpen} onOpenChange={setIsOpen} snapPoints={[1]}>
        <DrawerContent
          finalFocus={() => rowOf(chosen) ?? card.current?.querySelector<HTMLElement>("[data-account]") ?? true}
        >
          <DrawerHeader className="pb-0">
            <DrawerTitle className="sr-only">{current?.account.name}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>{detail}</DrawerBody>
        </DrawerContent>
      </Drawer>
    </Card>
  );
}

/** What shows while there are no customers: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<AccountHealthProps, "title" | "loading" | "failed" | "onRetry">): ReactNode {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-5xl gap-0 overflow-hidden p-0">
      <h2 className="p-4 text-sm text-muted-foreground @lg:p-5">{title}</h2>
      {loading ? (
        <>
          <span role="status" className="sr-only">
            Loading customers
          </span>
          <Skeleton className="mx-4 mb-9 h-8 w-48" />
          <div className="grid border-t @3xl:grid-cols-[23rem_minmax(0,1fr)] @4xl:grid-cols-[27rem_minmax(0,1fr)]">
            <div className="flex flex-col gap-6 p-4">
              {[60, 48, 55, 40].map((width) => (
                <div key={width}>
                  <Skeleton style={{ width: `${width}%` }} />
                  <Skeleton className="mt-2 h-3 w-4/5" />
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-4 border-l p-4 @max-3xl:hidden">
              <Skeleton className="h-6 w-44" />
              <Skeleton className="w-3/5" />
              <Skeleton className="mt-4 h-40 opacity-60" />
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The customers did not load" : "No customers yet"}
          description={failed ? "Check your connection and try again." : "You see here who may leave once the first ones pay."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
