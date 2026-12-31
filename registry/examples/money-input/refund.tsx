"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { MoneyInput } from "@/components/presets/money-input";

const PAID = 148000;
const write = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function MoneyInputRefund() {
  const [amount, setAmount] = useState<number | null>(25000);
  const [message, setMessage] = useState("");

  return (
    <Form
      className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-5"
      onFormSubmit={({ refund }) => setMessage(`Refund of ${write(refund)} sent.`)}
    >
      <div>
        <h3 className="text-lg leading-snug font-semibold">Refund Lena Hoff</h3>
        <p className="mt-1 text-sm text-muted-foreground">She paid {write(PAID)} on June 3.</p>
      </div>
      <Field name="refund">
        <FieldLabel>Amount</FieldLabel>
        <MoneyInput
          value={amount}
          onValueChange={(next) => {
            setAmount(next);
            setMessage("");
          }}
          min={1}
          max={PAID}
          required
        />
        <FieldDescription>{amount === PAID ? "The full payment goes back." : amount && amount < PAID ? `${write(PAID - amount)} stays with you.` : `Up to ${write(PAID)}.`}</FieldDescription>
        <FieldError match="valueMissing">Enter an amount.</FieldError>
        <FieldError match="rangeUnderflow">Enter more than $0.00.</FieldError>
        <FieldError match="rangeOverflow">You can refund {write(PAID)} at most.</FieldError>
      </Field>
      <Button type="submit" className="tabular-nums">
        Send refund
      </Button>
      <p role="status" className="text-sm text-muted-foreground empty:sr-only">
        {message}
      </p>
    </Form>
  );
}
