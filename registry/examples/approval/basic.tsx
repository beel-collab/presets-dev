"use client";

import { useState } from "react";
import { Approval, ApprovalChanges } from "@/components/presets/approval";
import { Button } from "@/components/presets/button";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export default function ApprovalBasic() {
  const [round, setRound] = useState(0);
  const [answered, setAnswered] = useState(false);

  return (
    <div className="grid w-full max-w-md gap-4">
      <Approval
        key={round}
        agent={{ name: "Claude Code", icon: <AppLogo app="claude-code" /> }}
        title="Change the limits of the checkout in production"
        description="With the old limits, the load test stopped at 200 carts."
        alwaysLabel="Always allow limit changes"
        onDecide={async () => {
          // Replace this wait with a call that tells your agent the answer.
          await new Promise((done) => setTimeout(done, 500));
          setAnswered(true);
        }}
      >
        <ApprovalChanges
          changes={[
            { label: "Longest run", before: "10 s", after: "30 s" },
            { label: "Memory", before: "1 GB", after: "2 GB" },
            { label: "Regions", before: "fra1", after: "fra1, iad1" },
          ]}
        />
      </Approval>
      <Button
        variant="ghost"
        size="sm"
        className={answered ? "justify-self-center text-muted-foreground" : "invisible"}
        onClick={() => {
          setAnswered(false);
          setRound(round + 1);
        }}
      >
        Ask me again
      </Button>
    </div>
  );
}
