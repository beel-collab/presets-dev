"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";

export default function EmptyStateProblems() {
  const [asked, setAsked] = useState(false);
  const [trying, setTrying] = useState(false);

  // Replace with your own request.
  function tryAgain() {
    setTrying(true);
    setTimeout(() => setTrying(false), 1200);
  }

  return (
    <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-2">
      <EmptyState
        kind="no-access"
        className="rounded-xl border border-transparent bg-card shadow-(--shadow-box)"
        title="You cannot see invoices yet"
        description="Paige Nash decides who can, and gets an email when you ask."
        action={
          <Button variant="secondary" size="sm" disabled={asked} focusableWhenDisabled onClick={() => setAsked(true)}>
            {asked ? "Paige was asked" : "Ask for access"}
          </Button>
        }
      />
      <EmptyState
        kind="error"
        className="rounded-xl border border-transparent bg-card shadow-(--shadow-box)"
        title="The reports did not load"
        description="Nothing is lost. The connection to our server was cut off."
        action={
          <Button variant="secondary" size="sm" loading={trying} onClick={tryAgain}>
            Try again
          </Button>
        }
      />
    </div>
  );
}
