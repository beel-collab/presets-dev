"use client";

import { SupportInbox } from "@/components/presets/support-inbox";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { links, listenToTeam, me, now, questions, savedAnswers, team } from "./sample";

// Stands in for your server.
const wait = (time: number) => () => new Promise((resolve) => setTimeout(resolve, time));

export default function SupportInboxBasic() {
  return (
    <SupportInbox
      questions={questions}
      me={me}
      team={team}
      now={now}
      savedAnswers={savedAnswers}
      company="Presets"
      logo={<PresetsLogo />}
      links={links}
      current="#support"
      user={{ name: "Lena Hoff", email: "lena@presets.example" }}
      onSave={wait(500)}
      onSend={wait(700)}
      onWriting={wait(0)}
      onListen={listenToTeam}
      onSignOut={wait(400)}
    />
  );
}
