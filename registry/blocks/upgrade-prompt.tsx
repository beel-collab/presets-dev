"use client";

import { type ReactNode, type RefObject, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Alert } from "@/components/presets/alert";
import { dayWriter, moneyWriter } from "@/components/presets/billing-money";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/presets/dialog";
import type { CurrentPlan, Plan } from "@/components/presets/plan-comparison-sums";
import { type UpgradeLimit, UpgradeOffer, type UpgradeState } from "@/components/presets/upgrade-prompt-offer";
import { getUpgrade } from "@/components/presets/upgrade-prompt-sums";

export interface Upgrade {
  plan: string;
  people?: number;
  /** What people agreed to pay today, with tax. Work it out again on your server. */
  due: number;
}

export interface UpgradePromptProps {
  /** What people wanted, such as "Agent cost". */
  name: string;
  title: string;
  /** Why they see this, in one or two short sentences. */
  text: string;
  /** The limit they reached, such as 2 of 2 workspaces. Shown as a bar, with the room the bigger plan adds. */
  limit?: UpgradeLimit;
  /** What the bigger plan has. Three or four, and the thing they wanted comes first. */
  gets: string[];
  /** The smallest plan first. With `people`, the prices are for one person. */
  plans: Plan[];
  current: CurrentPlan;
  /** The id of the plan that has it. */
  to: string;
  /** How many people the plan is paid for. Leave it out when one price is for everyone. */
  people?: number;
  /** The day of today at your company, such as "2026-12-23". */
  today: string;
  /** In hundredths of a percent, so 19% is 1900. */
  taxRate: number;
  /** The last four digits of the card that is charged. */
  card?: string;
  /** Where people change their card. */
  billingHref: string;
  /** Who can change the plan, when the person who is looking may not. */
  askName?: string;
  /** Charges the card and changes the plan. Wait until your server really has the new plan, and throw an error when it did not work. */
  onUpgrade: (upgrade: Upgrade) => Promise<unknown>;
  /** Sends the question to the person in askName. Throw an error when it did not work. Without it, there is no button to ask. */
  onAsk?: () => Promise<unknown>;
  /** Their plan has it. Then only the children show. */
  unlocked?: boolean;
  /** The thing they wanted. It takes the place of the card after the upgrade. */
  children?: ReactNode;
  /** Starts as one line, for people who said "Not now" before. */
  defaultSmall?: boolean;
  onSmallChange?: (small: boolean) => void;
  /** With true or false it is a dialog. Without it, it is a card in the page. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The button in the dialog that goes on after the upgrade, such as "Add the workspace". */
  goOnLabel?: string;
  /** Called when the dialog is closed with that button. Do what they wanted to do. */
  onGoOn?: () => void;
  /** Gets the focus when people close the dialog without going on. */
  returnFocus?: RefObject<HTMLElement | null>;
  currency?: string;
  locale?: string;
}

export function UpgradePrompt({
  name,
  title,
  text,
  limit,
  gets,
  plans,
  current,
  to,
  people,
  today,
  taxRate,
  card,
  billingHref,
  askName,
  onUpgrade,
  onAsk,
  unlocked,
  children,
  defaultSmall = false,
  onSmallChange,
  open,
  onOpenChange,
  goOnLabel = "Go on",
  onGoOn,
  returnFocus,
  currency = "USD",
  locale = "en-US",
}: UpgradePromptProps) {
  const [state, setState] = useState<UpgradeState>("idle");
  const [small, setSmall] = useState(defaultSmall);
  /** What was paid here. It stays as it was when the plan outside changes. */
  const [paid, setPaid] = useState<{ due: number; then: number; end: string; plan: string }>();
  const [seen, setSeen] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const showAgain = useRef<HTMLButtonElement>(null);
  const goesOn = useRef(false);

  const nameOf = (id: string) => plans.find((plan) => plan.id === id)?.name ?? id;
  const sums = getUpgrade(plans, current, to, people ?? 1, today, taxRate);
  const isDialog = open !== undefined;

  async function press() {
    if (state === "saving") return;
    goesOn.current = false;
    setState("saving");
    try {
      if (askName) {
        await onAsk?.();
        flushSync(() => setState("asked"));
        heading.current?.focus();
        return;
      }
      await onUpgrade({ plan: to, people, due: sums.due });
      flushSync(() => {
        setPaid({ due: sums.due, then: sums.then, end: sums.end, plan: nameOf(to) });
        setState("done");
      });
      // The button that was pressed is gone, so the keyboard goes on from the result.
      (isDialog ? heading : result).current?.focus();
    } catch {
      setState("failed");
    }
  }

  function changeSmall(next: boolean) {
    flushSync(() => setSmall(next));
    (next ? showAgain : heading).current?.focus();
    onSmallChange?.(next);
  }

  const money = moneyWriter(locale, currency);
  const day = dayWriter(locale, { month: "long", day: "numeric", year: current.period === "year" ? "numeric" : undefined });
  const receipt = paid && `You paid ${money(paid.due)}. The next payment is ${money(paid.then)} on ${day(paid.end)}.`;
  const offer = { limit, gets, from: nameOf(current.plan), to: nameOf(to), sums, period: current.period, people, card, billingHref, askName, canAsk: Boolean(onAsk), state, onPress: press, currency, locale };
  const words = "mt-1.5 text-sm text-pretty text-muted-foreground wrap-anywhere";
  const big = "text-xl leading-snug font-semibold text-balance outline-none wrap-anywhere";

  if (isDialog) {
    return (
      <Dialog
        open={open}
        // A payment that is on its way cannot be stopped, so the dialog waits for the answer.
        onOpenChange={(next) => state !== "saving" && onOpenChange?.(next)}
        onOpenChangeComplete={(isOpen) => {
          if (isOpen) return;
          // Somebody who was asked once is not asked again.
          if (state !== "asked") setState("idle");
          setPaid(undefined);
          if (goesOn.current) onGoOn?.();
        }}
      >
        <DialogContent className="@container block max-w-lg p-0" initialFocus={heading} finalFocus={() => (goesOn.current ? false : (returnFocus?.current ?? true))}>
          {paid ? (
            <div className="flex flex-col items-start p-5 text-sm">
              <Done />
              <DialogTitle ref={heading} tabIndex={-1} className={`mt-5 ${big}`}>
                You are on {paid.plan} now
              </DialogTitle>
              <DialogDescription className={words}>{receipt}</DialogDescription>
              <Button
                className="mt-6 min-h-9 pointer-coarse:min-h-10 w-full"
                onClick={() => {
                  goesOn.current = true;
                  onOpenChange?.(false);
                }}
              >
                {goOnLabel}
              </Button>
            </div>
          ) : (
            <UpgradeOffer
              {...offer}
              heading={
                <>
                  <DialogTitle ref={heading} tabIndex={-1} className={big}>
                    {title}
                  </DialogTitle>
                  <DialogDescription className={words}>{text}</DialogDescription>
                </>
              }
              wayOut={
                <DialogClose render={<Button variant="ghost" className="min-h-9 pointer-coarse:min-h-10" />} disabled={state === "saving"}>
                  {state === "asked" ? "Close" : "Not now"}
                </DialogClose>
              }
            />
          )}
        </DialogContent>
      </Dialog>
    );
  }

  if (paid) {
    return (
      <div className="flex w-full flex-col gap-4">
        <div ref={result} tabIndex={-1} className="rounded-lg outline-none">
          <Alert type="success" title={`You are on ${paid.plan} now`} closable open={!seen} onOpenChange={() => setSeen(true)}>
            {receipt}
          </Alert>
        </div>
        <div className="transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-4 starting:opacity-0">{children}</div>
      </div>
    );
  }
  if (unlocked) return children;

  if (small) {
    return (
      <div className="flex w-full items-center justify-between gap-4 rounded-xl bg-muted py-3 pr-3 pl-4 text-sm transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
        <p className="min-w-0 text-pretty wrap-anywhere">
          <span className="font-medium">{name}</span> <span className="text-muted-foreground">comes with {nameOf(to)}.</span>
        </p>
        <Button ref={showAgain} variant="secondary" size="sm" onClick={() => changeSmall(false)}>
          Show<span className="sr-only"> what {name} needs</span>
        </Button>
      </div>
    );
  }

  return (
    <Card className="@container w-full gap-0 p-0 transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
      <UpgradeOffer
        {...offer}
        heading={
          <>
            <h3 ref={heading} tabIndex={-1} className={big}>
              {title}
            </h3>
            <p className={words}>{text}</p>
          </>
        }
        wayOut={
          <Button variant="ghost" className="min-h-9 pointer-coarse:min-h-10" disabled={state === "saving"} onClick={() => changeSmall(true)}>
            {state === "asked" ? "Make it small" : "Not now"}
          </Button>
        }
      />
    </Card>
  );
}

function Done() {
  return (
    <svg viewBox="0 0 48 48" className="size-12 rounded-full bg-green-soft p-1.5 text-green-ink" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path
        d="m15.5 24.5 6 6L33 18.5"
        pathLength="1"
        strokeDasharray="1"
        className="transition-[stroke-dashoffset] delay-150 duration-400 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]"
      />
    </svg>
  );
}
