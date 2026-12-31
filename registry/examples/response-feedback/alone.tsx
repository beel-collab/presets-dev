"use client";

import { ResponseFeedback } from "@/components/presets/response-feedback";

export default function ResponseFeedbackAlone() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4">
      <p className="text-sm text-pretty text-muted-foreground">This summary was written by an AI. Is it useful?</p>
      <ResponseFeedback
        className="mt-2 -ml-2 w-auto"
        reasons={["Wrong numbers", "Left something out", "Hard to read"]}
        defaultValue={{ rating: "bad", reasons: ["Wrong numbers"], note: "" }}
        onSend={async () => {
          await new Promise((resolve) => setTimeout(resolve, 400));
          throw new Error("No connection");
        }}
      />
    </div>
  );
}
