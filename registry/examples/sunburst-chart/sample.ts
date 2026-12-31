import type { SunburstPart } from "@/components/presets/sunburst-chart";

// Sample content. The monthly costs of a made-up software company.
export const november: SunburstPart[] = [
  {
    label: "Cloud",
    parts: [
      { label: "Servers", parts: [{ label: "Live apps", value: 9840 }, { label: "Previews", value: 6210 }, { label: "Builds", value: 3480 }] },
      { label: "Databases", parts: [{ label: "Main copy", value: 7350 }, { label: "Backups", value: 4120 }] },
      { label: "Storage", parts: [{ label: "Files", value: 6480 }, { label: "Logs", value: 1930 }] },
      { label: "Domains", value: 760 },
    ],
  },
  {
    label: "Team",
    parts: [
      { label: "Engineering", parts: [{ label: "Wages", value: 21200 }, { label: "Courses", value: 900 }] },
      { label: "Support", parts: [{ label: "Europe", value: 8300 }, { label: "America", value: 6900 }] },
      { label: "Design", value: 7600 },
    ],
  },
  {
    label: "AI agents",
    parts: [
      { label: "Code", parts: [{ label: "Reviews", value: 5200 }, { label: "Tests", value: 3900 }, { label: "Bug fixes", value: 3100 }] },
      { label: "Answers", parts: [{ label: "Chat", value: 2850 }, { label: "Email", value: 1420 }] },
      { label: "Trying models", value: 1180 },
    ],
  },
  {
    label: "Marketing",
    parts: [
      { label: "Events", parts: [{ label: "Our own", value: 4950 }, { label: "Stands", value: 6000 }] },
      { label: "Ads", value: 5200 },
    ],
  },
  { label: "Tools", parts: [{ label: "Code host", value: 2980 }, { label: "Chat app", value: 1240 }, { label: "Notes", value: 610 }] },
];

const change: Record<string, number> = { "Live apps": 0.95, Previews: 0.7, Wages: 1, Reviews: 0.6, Tests: 0.55, Chat: 0.6, "Our own": 1.6, Files: 0.9, "Code host": 1 };
const before = (parts: SunburstPart[]): SunburstPart[] => parts.map((part) => (part.parts ? { ...part, parts: before(part.parts) } : { ...part, value: Math.round((part.value ?? 0) * (change[part.label] ?? 0.94)) }));
export const october = before(november);
