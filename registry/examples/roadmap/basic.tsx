"use client";

import { Roadmap } from "@/components/presets/roadmap";
import { people, samplePlans, today } from "./sample";

// Stands in for your server.
const save = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

export default function RoadmapBasic() {
  return <Roadmap title="Agents for everyone" today={today} people={people} plans={samplePlans} onSave={save} />;
}
