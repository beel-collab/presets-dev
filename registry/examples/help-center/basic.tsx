"use client";

import { HelpCenter } from "@/components/presets/help-center";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { articles, contact, notice, people, searches, topics } from "./sample";

// Use your own picture in your app.
const picture = "/photos/aurora-1920x720.webp";

// Stands in for your server.
const wait = (time: number) => () => new Promise((resolve) => setTimeout(resolve, time));

export default function HelpCenterBasic() {
  return <HelpCenter company="Presets" logo={<PresetsLogo />} links={[{ label: "Docs", href: "#docs" }, { label: "Your account", href: "#account" }]} picture={picture} articles={articles} topics={topics} searches={searches} notice={notice} contact={contact} people={people} onSend={wait(800)} onFeedback={wait(400)} />;
}
