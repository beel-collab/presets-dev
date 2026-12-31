"use client";

import { useState } from "react";
import { ActivityHeatmap } from "@/components/presets/activity-heatmap";
import { Button } from "@/components/presets/button";
import { buttonVariants } from "@/components/presets/button-variants";
import { PublicProfile } from "@/components/presets/profile-page-public";
import { photos as nature } from "@/registry/examples/cover-flow/photos";
import { photos as faces } from "@/registry/examples/team/photos";

// Sample content.
const person = {
  name: "Owen Adams",
  role: "Platform engineer at Presets",
  about: "I keep the servers running. Last year I moved all of them to new regions without a minute offline. Write to me before a big launch, not after it.",
  photo: faces.owen(320, 320),
  cover: { src: nature.coast(1800, 560), alt: "Cliffs above the open sea" },
  status: "online" as const,
  place: "Berlin",
  timeZone: "Europe/Berlin",
  since: "Here since March 2021",
};
const numbers = [
  { label: "Projects", value: "7" },
  { label: "Deploys in 2026", value: "412" },
  { label: "Reviews in 2026", value: "286" },
];
const projects = [
  { id: "gateway", name: "Gateway", text: "The first server every request meets. Now in 14 regions.", note: "Lead", href: "#gateway" },
  { id: "build-cache", name: "Build cache", text: "Keeps what did not change, so most builds take under a minute.", note: "Lead", href: "#build-cache" },
  { id: "agent-sandbox", name: "Agent sandbox", text: "A small machine for each agent run, gone when the run ends.", note: "Reviews", href: "#agent-sandbox" },
];
const facts = [
  { label: "Good to ask about", value: "Slow builds, databases, load tests, regions" },
  { label: "Works with", value: "Sam Ortiz, Noah Lindqvist, Holly Shaw" },
  { label: "Languages", value: "English, German, French" },
];

// Work on most weekdays, more before a launch. Replace it with your own numbers.
const days = Object.fromEntries(
  Array.from({ length: 182 }, (_, back) => {
    const date = new Date(Date.UTC(2026, 11, 29) - back * 86_400_000);
    const weekend = date.getUTCDay() % 6 === 0;
    const count = weekend ? (back % 5 === 0 ? 1 : 0) : (back * 7 + (back % 11) * 3) % 9;
    return [date.toISOString().slice(0, 10), count];
  }),
);

export default function ProfilePagePublic() {
  const [following, setFollowing] = useState(false);
  return (
    <PublicProfile
      person={person}
      numbers={numbers}
      projects={projects}
      facts={facts}
      actions={
        <>
          <Button variant="outline" aria-pressed={following} onClick={() => setFollowing(!following)}>
            {following ? "Following" : "Follow"}
          </Button>
          <a href="mailto:owen@presets.example" className={buttonVariants()}>
            Message
          </a>
        </>
      }
    >
      <h3 className="mb-4 font-semibold">Commits in the last half year</h3>
      <ActivityHeatmap label="Commits by day" days={days} to="2026-12-29" weeks={26} weekStart={1} unit={{ one: "commit", other: "commits" }} className="max-w-none" />
    </PublicProfile>
  );
}
