"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { dayWriter, moneyWriter, unitOf } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Skeleton } from "@/components/presets/skeleton";
import { actionNames, type WalletAction, WalletForm, type WalletMove } from "@/components/presets/wallet-form";
import { WalletList } from "@/components/presets/wallet-list";
import { WalletPocket } from "@/components/presets/wallet-pocket";
import { addWorkDays, getBalance, type PayMethod, type WalletEntry } from "@/components/presets/wallet-sums";

/** Amounts people often add or send, in the smallest unit. */
const quickAmounts = [2000, 5000, 10000];

const none: never[] = [];
const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export interface WalletProps {
  /** Leave out methods, people, opening or entries while you load. */
  methods?: PayMethod[];
  /** People you can send money to. */
  people?: { id: string; name: string }[];
  /** What was in the wallet before the oldest entry. */
  opening?: number;
  /** What went in and out, the newest first. */
  entries?: WalletEntry[];
  /** The day of today at your company, such as "2026-12-23". */
  today: string;
  /** Moves the money. Give back the id of the new entry, so people can stop it. Throw an error when no money has moved. */
  onMove: (move: WalletMove) => Promise<string | void>;
  /** Stops money that is on its way out. Throw an error when it did not work. Without it, nothing can be stopped. */
  onStop?: (id: string) => Promise<unknown>;
  /** Where people add a card or an account. */
  addHref: string;
  currency?: string;
  locale?: string;
  loading?: boolean;
}

export function Wallet({
  methods = none,
  people = none,
  opening,
  entries: given,
  today,
  onMove,
  onStop,
  addHref,
  currency = "USD",
  locale = "en-US",
  loading,
}: WalletProps) {
  const firstEntries = given ?? none;
  const [entries, setEntries] = useState(firstEntries);
  const [fresh, setFresh] = useState<string[]>([]);
  // New entries from outside, such as after loading. The same ones in a new list keep what was done here.
  const [loaded, setLoaded] = useState(firstEntries);
  if (!isSame(loaded, firstEntries)) {
    setLoaded(firstEntries);
    setEntries(firstEntries);
    setFresh([]);
  }
  const newest = useRef(loaded);
  useEffect(() => {
    newest.current = loaded;
  });
  const [chosen, setChosen] = useState<string>();
  const [action, setAction] = useState<WalletAction>();
  const [state, setState] = useState<"saving" | "failed">();
  const [stopping, setStopping] = useState<string>();
  const [stuck, setStuck] = useState<string>();
  const [news, setNews] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const formTitle = useRef<HTMLHeadingElement>(null);
  const actions = useRef<HTMLDivElement>(null);

  if (loading || !given || opening === undefined || methods === none || people === none) return <Loading />;

  const money = moneyWriter(locale, currency);
  const short = moneyWriter(locale, currency, { trailingZeroDisplay: "stripIfInteger" } as Intl.NumberFormatOptions);
  const writeDay = dayWriter(locale);
  const day = (one: string) => (one === today ? "Today" : writeDay(one));
  const { use, going, coming, comingBy } = getBalance(opening, entries);
  // Money goes out to an account. The card people chose comes back when they add money again.
  const isUsable = ({ kind }: PayMethod) => action !== "out" || kind === "account";
  const usable = methods.filter(isUsable);
  const method = usable.find(({ id }) => id === chosen) ?? usable[usable.length - 1];
  const thereOn = ({ days }: PayMethod) => (action === "add" && days === 0 ? today : addWorkDays(today, Math.max(days, 1)));

  function open(next: WalletAction) {
    flushSync(() => {
      setAction(next);
      setState(undefined);
      setNews("");
    });
    // The title and not the field, so no keyboard opens on a phone.
    formTitle.current?.focus({ preventScroll: true });
    formTitle.current?.closest("form")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  function close() {
    const last = action;
    flushSync(() => setAction(undefined));
    actions.current?.querySelector<HTMLElement>(`[data-action="${last}"]`)?.focus();
  }

  async function move(next: WalletMove) {
    setState("saving");
    const before = newest.current;
    let id: string | void;
    try {
      id = await onMove(next);
    } catch {
      setState("failed");
      return;
    }
    const person = people.find(({ id }) => id === next.person);
    const by = method && next.action !== "send" ? thereOn(method) : today;
    const entry: WalletEntry = {
      id: id || `new-${entries.length}`,
      day: today,
      name: person?.name ?? method?.name ?? "",
      note: { add: "Added", send: "Sent", out: "Paid out" }[next.action],
      amount: next.action === "add" ? next.amount : -next.amount,
      status: by === today ? "done" : "pending",
      by,
    };
    flushSync(() => {
      // Your new list may be here already, with this entry in it.
      setEntries((all) => (all.some(({ id }) => id === entry.id) || (!id && newest.current !== before) ? all : [entry, ...all]));
      setFresh((all) => [...all, entry.id]);
      setAction(undefined);
      setState(undefined);
      setNews(
        next.action === "send"
          ? `${person?.name} has your ${money(next.amount)}.`
          : next.action === "out"
            ? `${money(next.amount)} is on its way to ${entry.name}.`
            : by === today
              ? `${money(next.amount)} is in your wallet.`
              : `${money(next.amount)} is on its way. You can use it by ${writeDay(by)}.`,
      );
    });
    actions.current?.querySelector<HTMLElement>(`[data-action="${next.action}"]`)?.focus();
  }

  async function stop(entry: WalletEntry) {
    if (stopping || !onStop) return;
    setStopping(entry.id);
    setStuck(undefined);
    try {
      await onStop(entry.id);
    } catch {
      setStuck(entry.id);
      setStopping(undefined);
      return;
    }
    flushSync(() => {
      setEntries((all) => all.map((one) => (one.id === entry.id ? { ...one, status: "back", note: "You stopped it", day: today } : one)));
      setStopping(undefined);
      setNews(`Stopped. ${money(-entry.amount)} is back in your wallet.`);
    });
    // The button is gone, so the keyboard goes on from the title.
    title.current?.focus({ preventScroll: true });
  }

  return (
    <div className="@container w-full max-w-5xl text-sm">
      <h2 ref={title} tabIndex={-1} className="mb-5 text-2xl leading-8 font-semibold tracking-tight outline-none">
        Wallet
      </h2>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 @3xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @3xl:gap-8">
        <div className="mx-auto w-full max-w-md min-w-0 @3xl:max-w-none">
          <WalletPocket
            methods={methods}
            value={method?.id}
            onValueChange={setChosen}
            isUsable={isUsable}
            locked={state === "saving"}
            balance={use / unitOf(currency)}
            addHref={addHref}
            currency={currency}
            locale={locale}
          >
            {coming > 0 && (
              <p>
                {money(coming)} more {comingBy ? `by ${writeDay(comingBy)}` : "is on its way"}
              </p>
            )}
            {going > 0 && <p>{money(going)} on its way out is already taken off</p>}
            {coming === 0 && going === 0 && <p>Nothing is on its way</p>}
          </WalletPocket>
          <div className="mt-5">
            {action ? (
              <WalletForm
                key={action}
                title={formTitle}
                action={action}
                use={use}
                method={method}
                people={people}
                quick={quickAmounts}
                arrives={(method) => (thereOn(method) === today ? "Right away" : `By ${writeDay(thereOn(method))}`)}
                saving={state === "saving"}
                failed={state === "failed"}
                onMove={move}
                onCancel={close}
                money={money}
                short={short}
                currency={currency}
                locale={locale}
              />
            ) : (
              <div ref={actions} className="grid grid-cols-3 gap-2">
                {(["add", "send", "out"] as const).map((one) => (
                  <Button key={one} data-action={one} variant={one === "add" ? "default" : "secondary"} onClick={() => open(one)} className="h-auto min-h-16 flex-col rounded-lg px-1 py-2.5 *:flex-col *:gap-1.5">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={{ add: "M12 5v14M5 12h14", send: "M21 3 10 14M21 3l-6.5 18-4.5-7-7-4.5z", out: "M12 15V4M7.5 8.5 12 4l4.5 4.5M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" }[one]} />
                    </svg>
                    {actionNames[one]}
                  </Button>
                ))}
              </div>
            )}
            <p role="status" className="mt-3 text-center font-medium text-pretty empty:hidden">
              {news}
            </p>
          </div>
        </div>
        <WalletList entries={entries} opening={opening} fresh={fresh} stopping={stopping} stuck={stuck} onStop={onStop && stop} day={day} money={money} />
      </div>
    </div>
  );
}

function Loading() {
  return (
    <div className="@container w-full max-w-5xl">
      <p role="status" className="sr-only">
        Loading your wallet
      </p>
      <div aria-hidden="true">
        <Skeleton className="mb-5 h-7 w-28" />
        <div className="grid gap-8 @3xl:grid-cols-[5fr_6fr]">
          <Skeleton className="h-72 rounded-2xl" />
          <div className="flex flex-col gap-6 pt-4">
            {[52, 38, 60, 44, 50].map((width) => (
              <div key={width} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <Skeleton style={{ width: `${width}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
