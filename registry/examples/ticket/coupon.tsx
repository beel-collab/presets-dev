"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Ticket, TicketMain, TicketStub } from "@/components/presets/ticket";

export default function TicketCoupon() {
  const [used, setUsed] = useState(false);
  return (
    <Ticket aria-label="Coupon for one free month" className="max-w-xl">
      <TicketMain className="bg-orange-soft text-orange-ink">
        <p className="text-3xl leading-tight font-semibold tracking-tight">One free month</p>
        <p className="mt-2 text-pretty">With every yearly plan at Presets. Until October 31.</p>
        <Button size="sm" className="mt-6 print:hidden" onClick={() => setUsed(!used)}>
          {used ? "Take it back" : "Use it now"}
        </Button>
      </TicketMain>
      <TicketStub used={used} className="bg-orange-soft text-orange-ink">
        <p>
          Show this code
          <span className="block font-mono text-xl font-medium">MONTH-7K2</span>
        </p>
      </TicketStub>
    </Ticket>
  );
}
