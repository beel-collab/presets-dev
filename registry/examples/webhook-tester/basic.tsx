"use client";

import { WebhookTester } from "@/components/presets/webhook-tester";
import { sampleEvents, sampleTries, sampleUrl, sendTest } from "./sample";

export default function WebhookTesterBasic() {
  return <WebhookTester url={sampleUrl} events={sampleEvents} tries={sampleTries} onSend={sendTest} />;
}
