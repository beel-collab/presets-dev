"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Webhooks, type WebhookServer } from "@/components/presets/webhooks";
import type { Answer } from "@/components/presets/webhooks-delivery";
import { events, projectMissing, sampleAddresses } from "./sample";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
type Other = "works" | "broken";

// Stands in for your server. The secret is not a real one.
function makeCalls(other: Other): WebhookServer {
  const answer: Answer = other === "works" ? { code: 200, time: 96, body: "ok" } : { code: 500, time: 118, body: projectMissing };
  return {
    add: async () => {
      await wait(700);
      return { id: `address-${Date.now()}`, secret: "demo_secret_not_a_real_one_N3WX" };
    },
    change: () => wait(500),
    remove: () => wait(600),
    sendAgain: async () => {
      await wait(700 + Math.random() * 600);
      return answer;
    },
    test: async (_addressId, event) => {
      await wait(800);
      const id = `msg_test_${Date.now()}`;
      return { id, event, sent: "just now", tries: 1, message: { id, type: event, test: true, data: {} }, answer };
    },
  };
}

export default function WebhooksBasic() {
  const [other, setOther] = useState<Other>("broken");

  return (
    <div className="flex w-full max-w-4xl flex-col gap-4">
      {/* Only for this example: it decides what the other server answers. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        <span id="webhooks-other" className="text-muted-foreground">
          The server of the customer
        </span>
        <SegmentedControl
          aria-labelledby="webhooks-other"
          options={[
            { value: "broken", label: "Still fails" },
            { value: "works", label: "Works again" },
          ]}
          value={other}
          onValueChange={setOther}
          className="w-56"
        />
      </div>
      <Webhooks addresses={sampleAddresses} events={events} calls={makeCalls(other)} defaultDelivery="msg_4129" />
    </div>
  );
}
