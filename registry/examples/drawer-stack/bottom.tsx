"use client";

import { Button } from "@/components/presets/button";
import { DrawerStack, DrawerStackLink } from "@/components/presets/drawer-stack";

export default function DrawerStackBottom() {
  return (
    <DrawerStack
      side="bottom"
      className="max-w-lg"
      trigger={<Button variant="secondary">Get help</Button>}
      start="help"
      pages={{
        help: {
          title: "What is it about?",
          content: (
            <div>
              <DrawerStackLink to="deploy">A failed deployment</DrawerStackLink>
              <DrawerStackLink to="bill">My bill</DrawerStackLink>
            </div>
          ),
        },
        deploy: { title: "A failed deployment", content: <p className="text-sm leading-6">Open the deployment and read the last red line in the log. Your live site stays on the version from before.</p> },
        bill: { title: "My bill", content: <p className="text-sm leading-6">We charge your card on the first day of the month. You find all invoices in Settings, under Billing.</p> },
      }}
    />
  );
}
