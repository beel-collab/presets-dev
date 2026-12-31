"use client";

import { useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { SlideToConfirm } from "@/components/presets/slide-to-confirm";

const details = [
  { name: "From", value: "Everyday account" },
  { name: "For", value: "Ticket for the conference" },
  { name: "Arrives", value: "In a few seconds" },
];

export default function SlideToConfirmBasic() {
  const [round, setRound] = useState(0);
  const [isSent, setIsSent] = useState(false);

  async function send() {
    // Stands in for your server.
    await new Promise((done) => setTimeout(done, 1400));
    setIsSent(true);
  }

  return (
    <article className="w-full max-w-sm rounded-2xl border border-transparent bg-card shadow-(--shadow-box) p-5">
      <div className="flex flex-col items-center text-center">
        <Avatar name="Owen Adams" size="xl" aria-hidden="true" />
        <h3 className="mt-3 font-medium">Owen Adams</h3>
        <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">$240.00</p>
      </div>
      <dl className="mt-6 space-y-2.5 text-sm">
        {details.map(({ name, value }) => (
          <div key={name} className="flex justify-between gap-4">
            <dt className="text-muted-foreground">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <SlideToConfirm key={round} className="mt-6" action="Send $240" description="Owen gets it in a few seconds. You can't take it back." working="Sending" done="Sent to Owen" onConfirm={send} />
      {isSent && (
        <Button
          variant="ghost"
          className="mt-2 w-full"
          onClick={() => {
            setIsSent(false);
            setRound(round + 1);
          }}
        >
          Send again
        </Button>
      )}
    </article>
  );
}
