"use client";

import { useState } from "react";
import { Alert } from "@/components/presets/alert";
import { Button } from "@/components/presets/button";

export default function AlertError() {
  const [failed, setFailed] = useState(false);
  const [trying, setTrying] = useState(false);

  // Replace with your own request.
  function publish() {
    setTrying(true);
    setTimeout(() => {
      setTrying(false);
      setFailed(true);
    }, 800);
  }

  return (
    <div className="flex w-full max-w-xl flex-col gap-4 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <div>
        <h3 className="font-medium">Spring launch</h3>
        <p className="mt-1 text-sm text-muted-foreground">Nobody can see this page yet.</p>
      </div>
      <Alert type="error" title="The page is not published" open={failed} onOpenChange={setFailed} closable>
        <p>Two things need your attention first:</p>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>The page has no title.</li>
          <li>The link /spring is already used by another page.</li>
        </ul>
      </Alert>
      <Button className="self-end" loading={trying} onClick={publish}>
        Publish page
      </Button>
    </div>
  );
}
