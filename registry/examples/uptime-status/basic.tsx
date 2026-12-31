import { UptimeStatus } from "@/components/presets/uptime-status";
import type { Incident, Service } from "@/components/presets/uptime-status-days";

// Sample content. The time is fixed, so the example always looks the same. Your page passes the time of the last check.
const sampleNow = "2026-12-23T09:40:00Z";
const sampleServices: Service[] = [
  { id: "app", name: "Dashboard" },
  { id: "api", name: "API" },
  { id: "runs", name: "Agent runs" },
  { id: "mail", name: "Emails", since: "2026-10-12" },
];
const sampleIncidents: Incident[] = [
  {
    id: "mail-late",
    title: "Emails arrive late",
    services: ["mail"],
    level: "slow",
    start: "2026-12-23T08:55:00Z",
    updates: [
      { at: "2026-12-23T09:20:00Z", text: "We found the cause. New emails still take about 10 minutes. No email is lost." },
      { at: "2026-12-23T08:58:00Z", text: "Sign-in codes take up to 30 minutes to arrive. We are looking for the cause." },
    ],
  },
  {
    id: "api-keys",
    title: "The API refused every key",
    services: ["api", "app"],
    level: "down",
    start: "2026-12-08T17:12:00Z",
    end: "2026-12-08T17:54:00Z",
    updates: [
      { at: "2026-12-08T18:30:00Z", text: "A certificate had run out. We now get a warning 30 days before that happens. No key was lost." },
      { at: "2026-12-08T17:54:00Z", text: "All keys work again." },
      { at: "2026-12-08T17:20:00Z", text: "No key works, and the dashboard stays empty. Agents that already run go on." },
    ],
  },
  {
    id: "slow-search",
    title: "Search in the dashboard was slow",
    services: ["app"],
    level: "slow",
    start: "2026-11-27T08:05:00Z",
    end: "2026-11-27T11:25:00Z",
    updates: [{ at: "2026-11-27T11:25:00Z", text: "Many more people than usual looked at their runs. We added servers, and search is fast again." }],
  },
  {
    id: "run-move",
    title: "No new agent runs over night",
    services: ["runs"],
    level: "down",
    start: "2026-10-18T22:30:00Z",
    end: "2026-10-19T00:10:00Z",
    updates: [{ at: "2026-10-19T00:10:00Z", text: "We moved the runs to new servers, as we told you the week before. All of them are there." }],
  },
];

export default function UptimeStatusBasic() {
  return <UptimeStatus services={sampleServices} incidents={sampleIncidents} now={sampleNow} />;
}
