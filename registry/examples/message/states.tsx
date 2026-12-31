"use client";

import { useState } from "react";
import { Message } from "@/components/presets/message";

export default function MessageStates() {
  const [again, setAgain] = useState(false);

  return (
    <div className="flex w-full max-w-xl flex-col gap-8">
      <Message from="ai" status="thinking" text="" />
      <Message from="ai" status="stopped" text="The two contracts differ in three places. The first is the notice period, which" onRetry={() => {}} />
      <Message
        from="ai"
        status={again ? "thinking" : "failed"}
        text=""
        error="The answer did not arrive. The connection was lost after 30 seconds."
        onRetry={() => setAgain(true)}
      />
    </div>
  );
}
