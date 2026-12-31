"use client";

import { type FormEvent, type RefObject, useState } from "react";
import { Button } from "@/components/presets/button";
import { ChipGroup } from "@/components/presets/chip-group";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { MoneyInput } from "@/components/presets/money-input";
import { feeOn, type PayMethod } from "@/components/presets/wallet-sums";
import { cn } from "@/lib/utils";

export type WalletAction = "add" | "send" | "out";
export const actionNames: Record<WalletAction, string> = { add: "Add money", send: "Send", out: "Pay out" };

export interface WalletMove {
  action: WalletAction;
  /** In the smallest unit, such as cents. Without the fee. */
  amount: number;
  /** What the card pays on top. Work it out again on your server. */
  fee: number;
  /** The id of the card or account. */
  method?: string;
  /** The id of the person who gets it. */
  person?: string;
}

export interface WalletFormProps {
  title: RefObject<HTMLHeadingElement | null>;
  action: WalletAction;
  /** What people can use now. */
  use: number;
  method?: PayMethod;
  people: { id: string; name: string }[];
  /** Amounts that people often add or send. */
  quick: number[];
  /** When money of this method is there, such as "right away". */
  arrives: (method: PayMethod) => string;
  saving: boolean;
  failed: boolean;
  onMove: (move: WalletMove) => void;
  onCancel: () => void;
  money: (amount: number) => string;
  short: (amount: number) => string;
  currency: string;
  locale: string;
}

/** Add, send or pay out. All that will happen stands above the button. */
export function WalletForm({ title, action, use, method, people, quick, arrives, saving, failed, onMove, onCancel, money, short, currency, locale }: WalletFormProps) {
  const [amount, setAmount] = useState<number | null>(null);
  const [person, setPerson] = useState<string>();
  /** People pressed the button, so what is missing may be said now. */
  const [asked, setAsked] = useState(false);

  const isOut = action !== "add";
  const sum = amount ?? 0;
  const fee = action === "add" && method ? feeOn(sum, method) : 0;
  const problem = isOut && sum > use ? `You can use ${money(use)}.` : asked && sum === 0 ? "Write an amount." : "";
  const noPerson = action === "send" && !person;
  const noMethod = action !== "send" && !method;
  const to = people.find(({ id }) => id === person);
  const choices = action === "out" ? [use] : quick.filter((one) => !isOut || one <= use);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setAsked(true);
    if (sum === 0 || problem) return event.currentTarget.querySelector("input")?.focus();
    if (noPerson || noMethod) return;
    onMove({ action, amount: sum, fee, method: action === "send" ? undefined : method?.id, person: action === "send" ? person : undefined });
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <h3 ref={title} tabIndex={-1} className="text-base font-semibold outline-none">
        {actionNames[action]}
      </h3>
      <div inert={saving} className="flex flex-col gap-4">
        {action === "send" && (
          <div>
            <p aria-hidden="true" className="mb-2 leading-none font-medium">
              To
            </p>
            <ChipGroup aria-label="To" multiple={false} options={people.map(({ id, name }) => ({ value: id, label: name }))} value={person ? [person] : []} onValueChange={([next]) => setPerson(next)} />
            {asked && noPerson && (
              <p role="alert" className="mt-2 text-destructive">
                Choose who gets it.
              </p>
            )}
          </div>
        )}
        <Field invalid={problem !== ""}>
          <FieldLabel>Amount</FieldLabel>
          <MoneyInput value={amount} onValueChange={setAmount} currency={currency} locale={locale} className="[&_input]:text-xl [&_input]:font-semibold [&_input]:sm:text-xl [&>div]:h-12" />
          <FieldError match={problem !== ""}>{problem}</FieldError>
        </Field>
        {choices.some((one) => one > 0) && (
          <div className="flex flex-wrap gap-2">
            {choices.map((one) => (
              <Button key={one} size="sm" variant="secondary" onClick={() => setAmount(one)} className="rounded-full tabular-nums">
                {action === "out" ? `Everything, ${money(one)}` : short(one)}
              </Button>
            ))}
          </div>
        )}
      </div>

      <dl className="flex flex-col gap-2 border-t pt-4 tabular-nums">
        {action !== "send" && <Line name={action === "add" ? "From" : "To"}>{method ? `${method.name}, ${method.last4}` : "Nothing chosen"}</Line>}
        {fee > 0 && method && <Line name={`Fee, ${new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(method.fee / 10_000)}`}>{money(fee)}</Line>}
        {fee > 0 && <Line name={method?.kind === "card" ? "Your card pays" : "Your account pays"}>{money(sum + fee)}</Line>}
        {method && action !== "send" && <Line name="It is there">{arrives(method)}</Line>}
        {action === "send" && <Line name="It is there">Right away</Line>}
        {isOut && sum <= use && (
          <Line name="You can use then" strong>
            {money(use - sum)}
          </Line>
        )}
      </dl>
      {noMethod && <p className="text-pretty text-muted-foreground">{action === "out" ? "Money goes out to an account, not to a card. Add an account first." : "Add a card or an account first."}</p>}
      {failed && (
        <p role="alert" className="text-pretty text-destructive">
          That did not work. No money has moved. Try again.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <Button type="submit" loading={saving} disabled={noMethod} className="h-auto pointer-coarse:min-h-11 min-h-10 rounded-lg py-2 whitespace-normal">
          {action === "send" ? `Send ${sum ? money(sum) : "money"}${to ? ` to ${to.name}` : ""}` : `${action === "add" ? "Add" : "Pay out"} ${sum ? money(sum) : "money"}`}
        </Button>
        <Button variant="ghost" disabled={saving} onClick={onCancel} className="min-h-9 pointer-coarse:min-h-10">
          Cancel
        </Button>
      </div>
    </form>
  );
}

function Line({ name, strong, children }: { name: string; strong?: boolean; children: string }) {
  return (
    <div className={cn("flex justify-between gap-4", strong && "font-semibold")}>
      <dt className={cn("shrink-0", !strong && "text-muted-foreground")}>{name}</dt>
      <dd className="min-w-0 text-right wrap-anywhere">{children}</dd>
    </div>
  );
}
