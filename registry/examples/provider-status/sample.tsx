import type { ReactNode } from "react";
import type { Provider, ProviderDay } from "@/components/presets/provider-status";
import { AppLogo } from "@/registry/examples/logos/app-logo";

/** 30 good days, but for the ones named here. 0 is today. */
const days = (other: Record<number, ProviderDay> = {}) => Array.from({ length: 30 }, (_, index): ProviderDay => other[29 - index] ?? "good");

const tile = (logo: ReactNode) => (
  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md border bg-card text-foreground [&_svg]:size-5">
    {logo}
  </span>
);

const server = tile(
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 4.5h14v6H5zM5 13.5h14v6H5zM8.5 7.5h.01M8.5 16.5h.01" />
  </svg>,
);

// Made-up numbers. Fill this from your own checks, also for the models that run on your own servers.
export const providers: Provider[] = [
  { id: "openai", name: "OpenAI", models: "GPT", icon: tile(<AppLogo app="openai" />), speed: 390, days: days(), uptime: 1 },
  {
    id: "own",
    name: "Our own server",
    models: "Private files",
    icon: server,
    state: "down",
    speed: 8200,
    days: days({ 0: "down", 1: "slow", 12: "down" }),
    uptime: 0.9941,
    problem: {
      title: "Our own server does not answer",
      href: "#status",
      updates: [
        { at: "2026-12-21T14:31:00Z", text: "We found the cause, a full disk. We are moving the files to a larger one." },
        { at: "2026-12-21T14:08:00Z", text: "About half of all requests fail. Questions without files are not affected." },
      ],
    },
  },
  { id: "anthropic", name: "Anthropic", models: "Claude", icon: tile(<AppLogo app="anthropic" />), speed: 640, days: days(), uptime: 1 },
  {
    id: "speech",
    name: "Speech server",
    models: "Calls and voice notes",
    icon: server,
    state: "slow",
    speed: 2400,
    days: days({ 0: "slow", 8: "slow", 9: "slow", 23: "down" }),
    uptime: 0.9987,
    problem: { title: "Answers start late", updates: [{ at: "2026-12-21T13:45:00Z", text: "Many more calls than usual are waiting. We are adding a second server." }] },
  },
  { id: "google", name: "Google", models: "Gemini", icon: tile(<AppLogo app="gemini" />), speed: 520, days: days(), uptime: 1 },
];
