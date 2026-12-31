"use client";

import { Message } from "@/components/presets/message";
import { ResponseFeedback } from "@/components/presets/response-feedback";

export default function ResponseFeedbackBasic() {
  return (
    <div className="flex min-h-112 w-full max-w-xl flex-col gap-4">
      <Message from="person" text="How many requests can I send in a minute?" />
      <Message
        from="ai"
        text="You can send 100 requests a minute with one key. After that, every request gets the error 429."
        actions={
          <ResponseFeedback
            defaultValue={{ rating: "bad", reasons: ["Out of date"], note: "Since May it is 500 a minute on the Team plan." }}
            defaultOpen
            // Stands in for your server.
            onSend={() => new Promise((resolve) => setTimeout(resolve, 400))}
          />
        }
      />
    </div>
  );
}
