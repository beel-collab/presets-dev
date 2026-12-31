"use client";

import { useState } from "react";
import { FeedbackButton } from "@/components/presets/feedback-button";
import { SegmentedControl } from "@/components/presets/segmented-control";

export default function FeedbackButtonBasic() {
  const [result, setResult] = useState("works");

  // Stands in for your server.
  async function send() {
    await new Promise((done) => setTimeout(done, 700));
    if (result === "fails") throw new Error();
  }

  return (
    <div className="grid w-full justify-items-center gap-6">
      <article className="w-full max-w-lg rounded-2xl bg-card p-5 shadow-(--shadow-box)">
        <h3 className="text-lg font-semibold tracking-tight text-balance">Go back to an older version</h3>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm text-pretty">
          <li>Open the project and press Deployments.</li>
          <li>Choose the last version that worked.</li>
          <li>Press Go back. Your site changes within a few seconds.</li>
        </ol>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4 text-sm text-muted-foreground">
          Last changed on December 9
          <FeedbackButton align="end" question="What is missing on this page?" className="max-sm:w-full" onSend={send}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z" />
            </svg>
            Send feedback
          </FeedbackButton>
        </div>
      </article>
      <SegmentedControl
        aria-label="When you press Send"
        value={result}
        onValueChange={setResult}
        options={[
          { value: "works", label: "It is sent" },
          { value: "fails", label: "It fails" },
        ]}
      />
    </div>
  );
}
