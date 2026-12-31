"use client";

import { useState } from "react";
import { HoldToConfirm } from "@/components/presets/hold-to-confirm";

export default function HoldToConfirmBasic() {
  const [round, setRound] = useState(0);

  async function deleteWorkspace() {
    // Replace with a request to your server.
    await new Promise((resolve) => setTimeout(resolve, 1200));
    // Only for this demo: starts over, so you can try it again.
    setTimeout(() => setRound((now) => now + 1), 2500);
  }

  return (
    <div className="@container w-full max-w-lg">
      <div className="flex flex-col items-start gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 @md:flex-row @md:items-center @md:justify-between">
        <div>
          <h3 className="font-semibold">Delete Presets</h3>
          <p className="mt-1 text-sm text-pretty text-muted-foreground">Removes 12 projects and all their files.</p>
        </div>
        <HoldToConfirm key={round} action="Delete workspace" description="This removes 12 projects and all their files. You can't undo it." done="Deleted" onConfirm={deleteWorkspace} />
      </div>
    </div>
  );
}
