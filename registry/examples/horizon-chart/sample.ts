import type { HorizonChartRow } from "@/components/presets/horizon-chart";

/** Always the same numbers for the same seed, so the server and the browser agree. */
function numbers(seed: number) {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

const first = Date.UTC(2026, 10, 30);
const slots = 21 * 8;
const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const hour = new Intl.DateTimeFormat("en-US", { hour: "numeric", timeZone: "UTC" });
/** Every three hours for three weeks. */
export const times = Array.from({ length: slots }, (_, slot) => {
  const time = new Date(first + slot * 3 * 3_600_000);
  return `${day.format(time)}, ${hour.format(time)}`;
});

// Night, morning, noon and evening need different amounts, so each time of day has its own normal.
const usual = [0.55, 0.55, 0.8, 1.2, 1.35, 1.3, 1.1, 0.65];

type Event = [from: number, to: number, size: number];

/** The memory of one service in gigabytes. Each event makes it higher or lower for a while. */
function service(label: string, seed: number, size: number, ...events: Event[]): HorizonChartRow {
  const next = numbers(seed);
  const normal = Array.from({ length: slots }, (_, slot) => Math.round(size * usual[slot % 8]));
  let drift = 0;
  const values = normal.map((base, slot) => {
    drift = drift * 0.82 + (next() + next() - 1) * 0.055;
    const event = events.reduce((sum, [from, to, most]) => sum + (slot >= from && slot < to ? most * Math.min((slot - from + 1) / 5, 1, (to - slot) / 3) : 0), 0);
    return Math.round(base * (1 + drift + event));
  });
  return { label, normal, values };
}

// Sample content. The services of a platform. Search has a mistake in it, and needs more and more memory.
export const services = [
  service("Search", 1201, 84, [96, 200, 0.62]),
  service("Sign-in", 3402, 61, [20, 30, 0.16]),
  service("Live apps", 5603, 112),
  service("Previews", 7804, 73, [64, 81, -0.85]),
  service("Builds", 9005, 128, [120, 134, 0.24]),
  service("Billing", 1106, 55),
  service("Agents", 2207, 90, [40, 96, -0.2]),
  service("Webhooks", 3308, 47, [8, 14, 0.46], [152, 160, 0.38]),
  service("Logs", 4409, 66),
  service("Emails", 5510, 39, [100, 118, -0.34]),
];

const weeks = Array.from({ length: 52 }, (_, week) => week);
/** How many seconds a build took more or less than the average of last year. Nobody built the mobile app for five weeks. */
export const builds = [
  { label: "Web app", normal: 0, values: weeks.map((week) => Math.round((Math.sin(week / 6) * 1.6 + Math.sin(week / 2.3) * 0.7) * 10)) },
  { label: "API", normal: 0, values: weeks.map((week) => Math.round((Math.sin(week / 9 + 2) * 2.4 + Math.cos(week / 2) * 0.5) * 10)) },
  { label: "Mobile app", normal: 0, values: weeks.map((week) => (week > 17 && week < 23 ? null : Math.round((Math.sin(week / 13 - 1) * 2.9 + Math.sin(week / 1.7) * 0.6) * 10))) },
];
export const weekNames = weeks.map((week) => `Week ${week + 1}`);
