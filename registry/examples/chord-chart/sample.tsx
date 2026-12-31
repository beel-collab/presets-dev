import type { ReactNode } from "react";
import type { ChordLink } from "@/components/presets/chord-chart";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** The tools in the order of the circle. Groups of one kind share a color. */
export const tools: Record<string, { kind: string; icon: ReactNode }> = {
  Slack: { kind: "Chat", icon: <AppLogo app="slack" /> },
  GitHub: { kind: "Code", icon: <AppLogo app="github" /> },
  Vercel: { kind: "Code", icon: <AppLogo app="vercel" /> },
  Sentry: { kind: "Code", icon: <AppLogo app="sentry" /> },
  Linear: { kind: "Planning", icon: <AppLogo app="linear" /> },
  Notion: { kind: "Planning", icon: <AppLogo app="notion" /> },
  Figma: { kind: "Planning", icon: <AppLogo app="figma" /> },
};
const names = Object.keys(tools);

/** From the tool in the row to the one in the column. */
const links = (rows: number[][]): ChordLink[] => rows.flatMap((row, from) => row.map((value, to) => ({ from: names[from], to: names[to], value })));

// Made-up numbers.
export const thisWeek = links([
  [0, 50, 0, 0, 160, 45, 0],
  [420, 0, 260, 40, 310, 25, 0],
  [180, 240, 0, 35, 0, 0, 0],
  [150, 30, 0, 0, 90, 0, 0],
  [220, 130, 0, 0, 0, 60, 20],
  [70, 0, 0, 0, 40, 0, 0],
  [140, 15, 0, 0, 110, 30, 0],
]);
export const lastWeek = links([
  [0, 40, 0, 0, 120, 30, 0],
  [350, 0, 190, 30, 240, 20, 0],
  [130, 170, 0, 20, 0, 0, 0],
  [290, 60, 0, 0, 170, 0, 0],
  [180, 110, 0, 0, 0, 40, 30],
  [60, 0, 0, 0, 35, 0, 0],
  [190, 10, 0, 0, 80, 45, 0],
]);
