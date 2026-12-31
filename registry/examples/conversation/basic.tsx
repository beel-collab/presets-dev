"use client";

import { Conversation } from "@/components/presets/conversation";
import { customer, draft, entries, listenToCustomer, me, now, orders, subject, talk, team, writeDraft } from "./sample";

// Stands in for your server.
const wait = (time: number) => () => new Promise((resolve) => setTimeout(resolve, time));

export default function ConversationBasic() {
  return (
    <Conversation
      inboxHref="#inbox"
      subject={subject}
      customer={customer}
      orders={orders}
      talk={talk}
      entries={entries}
      draft={draft}
      me={me}
      team={team}
      now={now}
      onSend={wait(700)}
      onSave={wait(400)}
      onDraft={writeDraft}
      onListen={listenToCustomer}
    />
  );
}
