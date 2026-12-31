import type { HeroProps } from "@/components/presets/hero";
import { ReleaseCard } from "./release-card";

// Sample content: a tool that plans releases.
export const releaseHero: HeroProps = {
  title: "Know what ships next, and who is on it",
  text: "One shared list for every release. Your team sees the plan, and your customers see the progress.",
  action: { label: "Start for free", href: "#pricing" },
  second: { label: "See how it works", href: "#features" },
  picture: <ReleaseCard />,
};
