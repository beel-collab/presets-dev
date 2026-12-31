"use client";

import { Field } from "@base-ui/react/field";
import { NumberField as BaseNumberField } from "@base-ui/react/number-field";
import { type ChangeEvent, type ComponentProps, type KeyboardEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/presets/select";
import { useFormValue } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface MoneyInputProps
  extends Omit<BaseNumberField.Root.Props, "className" | "children" | "format" | "locale" | "step" | "onValueChange"> {
  className?: string;
  /** Three letters, such as "USD". */
  currency?: string;
  /** Lets people change the currency, such as ["USD", "EUR"]. Needs onCurrencyChange. */
  currencies?: string[];
  onCurrencyChange?: (currency: string) => void;
  /** The name of the currency list for screen readers. */
  currencyLabel?: string;
  /** Use "lg" when the amount is the main thing on the page. */
  size?: "default" | "lg";
  /** Decides the separators and where the symbol goes. */
  locale?: string;
  /** The amount in the smallest unit, such as cents. null means empty. */
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  placeholder?: string;
}

export function MoneyInput({
  className,
  currency = "USD",
  currencies,
  onCurrencyChange,
  currencyLabel = "Currency",
  size = "default",
  locale = "en-US",
  onValueChange,
  placeholder,
  min = 0,
  "aria-label": ariaLabel,
  value: controlled,
  defaultValue,
  ref,
  ...props
}: MoneyInputProps) {
  const [value, setValue, root] = useFormValue<number | null, HTMLDivElement>(controlled, defaultValue ?? null, ref);
  const nameId = useId();
  const money = getMoney(locale, currency);
  const isLarge = size === "lg";
  const symbol = <span aria-hidden="true" className={cn("shrink-0 text-muted-foreground select-none", isLarge ? "text-3xl font-semibold" : "text-base sm:text-sm")}>{money.symbol}</span>;

  return (
    <BaseNumberField.Root
      ref={root}
      data-slot="money-input"
      min={min}
      // Too high or too low is an error people can read, not a number that changes under their hands.
      allowOutOfRange
      step="any"
      locale="en-US"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange?.(next);
      }}
      className={cn("w-full", className)}
      {...props}
    >
      <BaseNumberField.Group
        render={({ children, ...group }, { disabled, readOnly }) => (
          <div {...group}>
            {children}
            {currencies && (
              // Its own Field, so the label and the errors outside stay with the amount.
              <Field.Root className="shrink-0">
                <Select value={currency} onValueChange={(next) => next && onCurrencyChange?.(next)} disabled={disabled} readOnly={readOnly}>
                  <SelectTrigger aria-label={currencyLabel} className={cn("w-auto gap-1.5 border-0 bg-secondary font-medium", isLarge ? "h-8 ps-3 pe-2.5" : "h-7 rounded-sm ps-2.5 pe-1.5")}>
                    {currency}
                  </SelectTrigger>
                  <SelectContent>
                    {currencies.map((code) => (
                      <SelectItem key={code} value={code} description={new Intl.DisplayNames(locale, { type: "currency" }).of(code)}>
                        {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field.Root>
            )}
          </div>
        )}
        className={cn(
          "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full cursor-text items-center gap-1.5 rounded-md border border-input bg-background px-3 transition-colors data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "outline-ring not-data-disabled:hover:border-ring/30 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:-outline-offset-1",
          "has-aria-invalid:border-destructive has-aria-invalid:outline-destructive",
          isLarge && "h-16 gap-1 rounded-lg px-4",
          currencies && (isLarge ? "pe-3" : "pe-1"),
        )}
        // A press on the symbol goes to the number. The open currency list also reports its presses here.
        onMouseDown={(event) => {
          const target = event.target as HTMLElement;
          if (!event.currentTarget.contains(target) || target.closest("input, button")) return;
          event.preventDefault();
          event.currentTarget.querySelector("input")?.focus();
        }}
      >
        {money.symbolFirst && symbol}
        <BaseNumberField.Input
          aria-label={ariaLabel}
          aria-describedby={nameId}
          placeholder={placeholder ?? money.write(0)}
          className={isLarge ? "text-3xl font-semibold tracking-tight sm:text-3xl" : undefined}
          render={(input, { value }) => <Amount {...input} amount={value} money={money} allowNegative={min < 0} max={props.max ?? Infinity} min={min} />}
        />
        {!money.symbolFirst && symbol}
        <span id={nameId} hidden>
          {money.name}
        </span>
      </BaseNumberField.Group>
    </BaseNumberField.Root>
  );
}

interface AmountProps extends ComponentProps<"input"> {
  amount: number | null;
  money: Money;
  allowNegative: boolean;
  min: number;
  max: number;
}

interface Edit {
  text: string;
  caret: number;
}

function Amount({ amount, money, allowNegative, min, max, onChange, onBlur, className, ...props }: AmountProps) {
  // The text while people type. Between edits the amount is written out in full, such as 1,250.00.
  const [edit, setEdit] = useState<Edit>();
  const box = useRef<HTMLInputElement>(null);
  const past = useRef<Edit[]>([]);
  const usedNumpad = useRef(false);
  const text = edit && money.read(edit.text) === amount ? edit.text : amount === null ? "" : money.write(amount);

  useLayoutEffect(() => {
    if (edit && box.current === document.activeElement) box.current?.setSelectionRange(edit.caret, edit.caret);
  }, [edit]);

  /** Base UI keeps the amount and tells the form. It only needs to see it as a plain whole number. */
  function save(next: Edit, input: HTMLInputElement, undoing = false) {
    if (!undoing && next.text !== text) past.current.push({ text, caret: next.caret + text.length - next.text.length });
    box.current = input;
    setEdit(next);
    const number = money.read(next.text);
    if (number !== amount) onChange?.({ nativeEvent: new Event("input"), currentTarget: { value: number === null ? "" : String(number) } } as ChangeEvent<HTMLInputElement>);
  }

  function change(event: ChangeEvent<HTMLInputElement>) {
    const { inputType = "", data } = event.nativeEvent as InputEvent;
    let { value } = event.currentTarget;
    let caret = event.currentTarget.selectionStart ?? value.length;
    const typed = inputType === "insertText" && data?.length === 1 ? data : "";
    const point = text.indexOf(money.point);

    if ((typed === "." || typed === ",") && money.digits > 0) {
      // Phones and number pads have one key for the decimal point, whatever the language.
      const isPoint = typed === money.point || usedNumpad.current || matchMedia("(pointer: coarse)").matches;
      const rest = value.slice(0, caret - 1) + value.slice(caret);
      if (isPoint && !rest.includes(money.point)) value = value.slice(0, caret - 1) + money.point + value.slice(caret);
      // There is a point already: step over it when it is next, and ignore the key otherwise.
      else [value, caret] = [rest, isPoint && rest[caret - 1] === money.point ? caret : caret - 1];
    }
    if (inputType.startsWith("deleteContent") && value.length === text.length - 1) {
      const back = inputType === "deleteContentBackward";
      const removed = text[caret];
      if (removed === money.point && point < text.length - 1 && point > 0) {
        // Removing the point would make the amount a hundred times bigger, so the caret steps over it.
        [value, caret] = [text, back ? caret : caret + 1];
      } else if (!isDigit(removed) && removed !== "-" && removed !== money.point) {
        // A separator is not part of the amount. The key removes the digit next to it.
        [value, caret] = back
          ? [value.slice(0, caret - 1) + value.slice(caret), caret - 1]
          : [value.slice(0, caret) + value.slice(caret + 1), caret];
      }
    }
    save(money.tidy(value, caret, allowNegative), event.currentTarget);
  }

  function paste(event: React.ClipboardEvent<HTMLInputElement>) {
    const { selectionStart, selectionEnd, readOnly } = event.currentTarget;
    event.preventDefault();
    const pasted = money.clean(event.clipboardData.getData("text"));
    if (readOnly || !/\d/.test(pasted)) return;
    const [before, after] = [text.slice(0, selectionStart ?? 0), text.slice(selectionEnd ?? 0)];
    const middle = (before + after).includes(money.point) ? pasted.split(money.point)[0] : pasted;
    save(money.tidy(before + middle + after, before.length + middle.length, allowNegative), event.currentTarget);
  }

  function press(event: KeyboardEvent<HTMLInputElement>) {
    usedNumpad.current = event.code === "NumpadDecimal";
    if (event.currentTarget.readOnly) return;
    if (event.key.toLowerCase() === "z" && (event.metaKey || event.ctrlKey) && !event.shiftKey) {
      // The browser cannot undo text that was changed by code.
      event.preventDefault();
      const last = past.current.pop();
      if (last) save(last, event.currentTarget, true);
    }
    const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const step = 10 ** money.digits * (event.shiftKey ? 10 : 1);
    const next = money.write(Math.min(Math.max((amount ?? 0) + step * direction, min), max));
    save({ text: next, caret: next.length }, event.currentTarget);
  }

  return (
    <input
      {...props}
      value={text}
      inputMode={allowNegative ? "text" : money.digits ? "decimal" : "numeric"}
      // 16px text on phones stops iOS from zooming in when the input is focused.
      className={cn("h-full w-full min-w-0 bg-transparent text-base tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed sm:text-sm", className)}
      onChange={change}
      onPaste={paste}
      onKeyDown={press}
      onBlur={(event) => {
        setEdit(undefined);
        past.current = [];
        onBlur?.(event);
      }}
    />
  );
}

const isDigit = (character = "") => character >= "0" && character <= "9";
// More digits than this do not fit in a JavaScript number.
const MOST_DIGITS = 15;

type Money = ReturnType<typeof getMoney>;

/** How one currency is read and written in one language. */
function getMoney(locale: string, currency: string) {
  const options = { style: "currency", currency, numberingSystem: "latn" } as const;
  const narrow = new Intl.NumberFormat(locale, { ...options, currencyDisplay: "narrowSymbol" });
  const parts = narrow.formatToParts(1234567.8);
  const digits = narrow.resolvedOptions().maximumFractionDigits ?? 2;
  const plain = new Intl.NumberFormat(locale, { numberingSystem: "latn", minimumFractionDigits: 1 }).formatToParts(1234567.8);
  const point = plain.find(({ type }) => type === "decimal")?.value ?? ".";
  const whole = new Intl.NumberFormat(locale, { numberingSystem: "latn", maximumFractionDigits: 0 });
  const names = new Intl.NumberFormat(locale, { ...options, currencyDisplay: "name" }).formatToParts(2);

  /** Groups the digits and says where the caret goes: after the same digit as before. */
  function tidy(text: string, caret: number, allowNegative: boolean): Edit {
    const keep = (part: string) => [...part].filter((character) => isDigit(character) || character === point).join("");
    const negative = allowNegative && /^\D*[-−]/.test(text);
    const all = keep(text);
    let place = keep(text.slice(0, caret)).length;
    const [first, ...others] = all.split(point);
    const hasPoint = others.length > 0 && digits > 0;
    let start = first.replace(/^0+(?=\d)/, "");
    place = Math.max(place - (first.length - start.length), 0);
    if (hasPoint && !start) {
      start = "0";
      place += 1;
    }
    start = start.slice(0, MOST_DIGITS - digits);
    const end = others.join("").slice(0, digits);
    const grouped = (negative ? "-" : "") + (start && whole.format(Number(start))) + (hasPoint ? point + end : "");
    let index = negative && caret > 0 ? 1 : 0;
    for (let seen = 0; seen < place && index < grouped.length; index += 1) {
      if (isDigit(grouped[index]) || grouped[index] === point) seen += 1;
    }
    return { text: grouped, caret: index };
  }

  return {
    digits,
    point,
    tidy,
    symbol: parts.find(({ type }) => type === "currency")?.value ?? currency,
    symbolFirst: parts.findIndex(({ type }) => type === "currency") < parts.findIndex(({ type }) => type === "integer"),
    name: names.find(({ type }) => type === "currency")?.value ?? currency,
    /** 125000 becomes 1,250.00. */
    write(amount: number) {
      const text = String(Math.abs(amount)).padStart(digits + 1, "0");
      const cut = text.length - digits;
      return (amount < 0 ? "-" : "") + whole.format(Number(text.slice(0, cut))) + (digits ? point + text.slice(cut) : "");
    },
    /** 1,250.5 becomes 125050. It works on the digits, so nothing is lost to rounding. */
    read(text: string) {
      const [start, end = ""] = text.split(point);
      const all = start.replace(/\D/g, "") + end.replace(/\D/g, "").slice(0, digits).padEnd(digits, "0");
      if (!/\d/.test(text)) return null;
      return text.startsWith("-") ? -Number(all) : Number(all);
    },
    /** Pasted text may come from another language. $1,250.00 and 1.250,00 € are the same amount. */
    clean(text: string) {
      const found = text.match(/[-−]?[^\d-−]*\d[\d.,'’\s]*/)?.[0].trimEnd().replace(/[.,]$/, "") ?? "";
      const marks = found.match(/[.,]/g) ?? [];
      const last = marks[marks.length - 1];
      const after = last ? found.length - found.lastIndexOf(last) - 1 : 0;
      const isGroup = !last || (new Set(marks).size === 1 && (marks.length > 1 || (last !== point && after === 3)));
      const cut = isGroup ? found.length : found.lastIndexOf(last);
      const [start, end] = [found.slice(0, cut), found.slice(cut)].map((part) => part.replace(/\D/g, ""));
      const sign = /^[-−]/.test(found) ? "-" : "";
      return sign + start + (end && digits ? point + end : "");
    },
  };
}
