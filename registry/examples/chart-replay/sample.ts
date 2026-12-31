import type { ReplayMoment, ReplaySeries } from "@/components/presets/chart-replay-story";

// Sample content: how many teams use each feature of a platform. Agents are new, and grow the most.
export const moments: ReplayMoment[] = Array.from({ length: 12 }, (_, index) => {
  const date = new Date(Date.UTC(2025, 8 + index, 1));
  const write = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
  return { name: write({ month: "long", year: "numeric" }), short: write({ month: "short" }) };
});

export const series: ReplaySeries[] = [
  { name: "Deployments", values: [1980, 2040, 2090, 2130, 2190, 2260, 2310, 2380, 2440, 2500, 2560, 2610] },
  { name: "Preview links", values: [1760, 1830, 1890, 1920, 1990, 2060, 2130, 2190, 2240, 2310, 2360, 2420] },
  { name: "Error alerts", values: [1620, 1650, 1690, 1700, 1740, 1760, 1790, 1810, 1850, 1880, 1900, 1930] },
  { name: "Agents", values: [90, 160, 260, 390, 560, 780, 1040, 1330, 1640, 1960, 2290, 2640] },
  { name: "Build logs", values: [1480, 1470, 1500, 1460, 1450, 1470, 1440, 1430, 1450, 1420, 1410, 1400] },
  { name: "Databases", values: [640, 700, 770, 830, 910, 990, 1080, 1170, 1260, 1340, 1430, 1520] },
  { name: "Timed jobs", values: [1090, 1100, 1120, 1110, 1130, 1150, 1140, 1160, 1180, 1170, 1190, 1200] },
  { name: "File storage", values: [820, 840, 850, 870, 880, 900, 930, 940, 960, 980, 990, 1010] },
];
