"use client";

import { type AlertRule, AlertRules } from "@/components/presets/alert-rules";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** One value for each quarter of an hour, for one day. The same numbers each time, so the server and the browser agree. */
const day = (middle: number, wave: number, bumps: Record<number, number> = {}) =>
  Array.from({ length: 96 }, (_, at) => Number((middle + wave * Math.sin(at / 9) + wave * 0.35 * Math.sin(at * 2.3) + (bumps[at] ?? 0)).toFixed(2)));

const metrics = [
  { id: "errors", name: "failed requests", unit: "%", step: 0.1, history: day(0.8, 0.3, { 30: 1.9, 31: 2.6, 32: 2.8, 33: 2.1, 34: 1.2, 71: 2.2 }) },
  { id: "speed", name: "the slowest answers", unit: " ms", step: 10, history: day(420, 60, { 31: 240, 32: 310, 33: 280, 34: 120 }) },
  { id: "cost", name: "the cost of agents", unit: " dollars an hour", step: 1, history: day(14, 5, { 60: 9, 61: 16, 62: 21, 63: 24, 64: 22, 65: 18, 66: 8 }) },
];

const mail = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
  </svg>
);

const rules: AlertRule[] = [
  { id: "1", metric: "errors", side: "above", limit: 2, lasts: 2, channel: "slack", isOn: true },
  { id: "2", metric: "cost", side: "above", limit: 30, lasts: 4, channel: "email", isOn: true },
  { id: "3", metric: "speed", side: "above", limit: 800, lasts: 1, channel: "slack", isOn: false },
];

export default function AlertRulesBasic() {
  return (
    <AlertRules
      className="max-w-4xl"
      metrics={metrics}
      channels={[
        { id: "slack", name: "Slack", icon: <AppLogo app="slack" /> },
        { id: "email", name: "Email", icon: mail },
      ]}
      durations={[
        { value: 1, label: "at once" },
        { value: 2, label: "for 30 minutes" },
        { value: 4, label: "for an hour" },
      ]}
      period="the last 24 hours"
      defaultRules={rules}
      onSave={() => new Promise((resolve) => setTimeout(resolve, 700))}
    />
  );
}
