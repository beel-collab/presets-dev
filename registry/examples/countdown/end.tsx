"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { Countdown } from "@/components/presets/countdown";

export default function CountdownEnd() {
  const [to, setTo] = useState<number>();
  const [isOpen, setIsOpen] = useState(false);

  function start() {
    setIsOpen(false);
    setTo(Date.now() + 8000);
  }

  return (
    <div className="grid justify-items-center gap-6 text-center">
      {to ? (
        <Countdown to={to} label="Ticket sales start in" seconds="always" onEnd={() => setIsOpen(true)}>
          <p className="text-2xl font-semibold">Tickets are on sale.</p>
          <p className="mt-1 text-sm text-muted-foreground">The first 200 for the conference are 30% off.</p>
        </Countdown>
      ) : (
        <p className="text-sm text-muted-foreground">Eight seconds, to see what happens at zero.</p>
      )}
      <div className="flex gap-2">
        <Button disabled={!isOpen}>Get a ticket</Button>
        <Button variant="secondary" onClick={start}>
          {to ? "Start again" : "Start"}
        </Button>
      </div>
    </div>
  );
}
