"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { CreditCardStack } from "@/components/presets/credit-card-stack";
import { cards } from "./sample";

export default function CreditCardStackPay() {
  const [id, setId] = useState("studio");
  const card = cards.find((one) => one.id === id);

  return (
    <div className="w-full max-w-xs">
      <h3 className="mb-4 text-lg font-semibold">How do you want to pay?</h3>
      <CreditCardStack aria-label="How do you want to pay?" cards={cards.slice(1)} value={id} onValueChange={setId} />
      <Button size="lg" className="mt-5 w-full">
        Pay $48.00 with •••• {card?.last4}
      </Button>
    </div>
  );
}
