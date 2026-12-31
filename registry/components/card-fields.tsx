"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Field, FieldError, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { cn } from "@/lib/utils";

// This file stands in for your payment provider. Replace all of it with the card fields the provider gives you.
// Those load from the provider, so a card number never touches your page, your server or your logs.
// Do not send these inputs to your own server. They have no name, so a form never includes them.
// The blocks that use this file ask for onSaveCard, which saves the card at the provider.

export interface SavedCard {
  /** The name your payment provider gave the card. */
  id: string;
  last4: string;
  /** Year and month, such as "2028-08". */
  expires: string;
  /** The logo of its brand, such as Visa. */
  logo?: ReactNode;
}

const digitsOf = (text: string) => text.replace(/\D/g, "");

function writeNumber(text: string) {
  return digitsOf(text).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
}

function writeExpiry(text: string) {
  let digits = digitsOf(text).slice(0, 4);
  // 8 can only mean August.
  if (/^[2-9]/.test(digits)) digits = `0${digits}`.slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}

/** The last digit of a card number checks the others, so most typing mistakes show at once. */
function isCardNumber(text: string) {
  const digits = digitsOf(text);
  const total = [...digits].reverse().reduce((sum, digit, index) => {
    const value = Number(digit) * (index % 2 ? 2 : 1);
    return sum + (value > 9 ? value - 9 : value);
  }, 0);
  return digits.length >= 12 && total % 10 === 0;
}

function checkExpiry(text: string) {
  const [month, year] = [Number(text.slice(0, 2)), Number(text.slice(3))];
  if (!/^\d\d\/\d\d$/.test(text) || month < 1 || month > 12) return "Enter the month and year, like 08/28.";
  const now = new Date();
  return (2000 + year) * 12 + month < now.getFullYear() * 12 + now.getMonth() + 1 ? "This card has expired." : null;
}

export function CardFields({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("grid grid-cols-2 gap-x-3 gap-y-5", className)} {...props}>
      <Field className="col-span-2" validate={(value) => (!value || isCardNumber(String(value)) ? null : "Check the card number. A digit is wrong or missing.")}>
        <FieldLabel>Card number</FieldLabel>
        <CardInput write={writeNumber} autoComplete="cc-number" placeholder="1234 1234 1234 1234" />
        <FieldError match="valueMissing">Enter the card number.</FieldError>
        <FieldError match="customError" />
      </Field>
      <Field validate={(value) => (value ? checkExpiry(String(value)) : null)}>
        <FieldLabel>Expires</FieldLabel>
        <CardInput write={writeExpiry} autoComplete="cc-exp" placeholder="MM/YY" />
        <FieldError match="valueMissing">Enter the date on the card.</FieldError>
        <FieldError match="customError" />
      </Field>
      <Field validate={(value) => (value && String(value).length < 3 ? "It has 3 or 4 digits." : null)}>
        <FieldLabel>Security code</FieldLabel>
        <CardInput write={(text) => digitsOf(text).slice(0, 4)} autoComplete="cc-csc" placeholder="123" />
        <FieldError match="valueMissing">Enter the code on the card.</FieldError>
        <FieldError match="customError" />
      </Field>
    </div>
  );
}

/** Adds the spaces while people type, and keeps the caret after the same digit. */
function CardInput({ write, ...props }: { write: (text: string) => string; autoComplete: string; placeholder: string }) {
  const [text, setText] = useState("");
  return (
    <Input
      required
      inputMode="numeric"
      className="tabular-nums"
      value={text}
      onChange={({ currentTarget: input }) => {
        const next = write(input.value);
        const before = digitsOf(input.value.slice(0, input.selectionStart ?? 0)).length;
        const atEnd = input.selectionStart === input.value.length;
        let caret = 0;
        for (let seen = 0; seen < before && caret < next.length; caret += 1) if (/\d/.test(next[caret])) seen += 1;
        input.value = next;
        input.setSelectionRange(atEnd ? next.length : caret, atEnd ? next.length : caret);
        setText(next);
      }}
      {...props}
    />
  );
}

/** A small drawing of a card. It has no logo and no number, so it fits every card. */
export function CardPicture({ declined, className }: { declined?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 56 36"
      className={cn("h-9 w-14 shrink-0 overflow-visible text-primary", className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <rect width="56" height="36" rx="5.5" fill="currentColor" stroke="none" />
      <g className="stroke-background">
        <rect x="7" y="9.5" width="9" height="7" rx="1.75" />
        <path d="M7.5 26.5h13M25 26.5h8" />
      </g>
      {/* A red mark on the corner, when the bank said no. */}
      {declined && (
        <g strokeWidth="2.5">
          <circle cx="53" cy="4" r="9.5" className="fill-destructive stroke-muted" />
          <path d="m49.75.75 6.5 6.5m0-6.5-6.5 6.5" className="stroke-background" />
        </g>
      )}
    </svg>
  );
}
