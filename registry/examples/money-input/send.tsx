"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { Field, FieldDescription, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { MoneyInput } from "@/components/presets/money-input";

const balances: Record<string, number> = { USD: 418050, EUR: 126000, GBP: 84075 };

export default function MoneyInputSend() {
  const [currency, setCurrency] = useState("USD");
  const [amount, setAmount] = useState<number | null>(25000);
  const [sent, setSent] = useState("");
  const balance = balances[currency];
  const write = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency });

  return (
    <Card className="w-full max-w-md">
      <div className="flex items-center gap-3">
        <Avatar aria-hidden="true" name="Owen Adams" />
        <h3 className="text-lg leading-snug font-semibold">Send money to Owen Adams</h3>
      </div>
      <Form className="grid gap-5" onFormSubmit={() => setSent(`${write(amount ?? 0)} sent.`)}>
        <Field name="amount">
          <FieldLabel>Amount</FieldLabel>
          <MoneyInput
            size="lg"
            currencies={Object.keys(balances)}
            currency={currency}
            onCurrencyChange={setCurrency}
            value={amount}
            onValueChange={(next) => {
              setAmount(next);
              setSent("");
            }}
            min={1}
            max={balance}
            required
          />
          <div className="flex min-h-6 w-full items-center justify-between gap-3">
            <FieldDescription>You have {write(balance)}.</FieldDescription>
            {amount !== balance && (
              <Button variant="link" className="h-6 px-0 text-xs underline" onClick={() => setAmount(balance)}>
                Send all of it
              </Button>
            )}
          </div>
          <FieldError match="valueMissing">Enter an amount.</FieldError>
          <FieldError match="rangeUnderflow">Enter more than {write(0)}.</FieldError>
          <FieldError match="rangeOverflow">That is more than you have.</FieldError>
        </Field>
        <Button type="submit" size="lg" className="tabular-nums">
          {amount ? `Send ${write(amount)}` : "Send"}
        </Button>
        <p role="status" className="text-center text-sm text-muted-foreground empty:sr-only">
          {sent}
        </p>
      </Form>
    </Card>
  );
}
