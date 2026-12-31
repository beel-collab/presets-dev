import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Something people can set for one app. A choice has options, everything else is a switch. */
export interface AppSetting {
  id: string;
  label: string;
  description?: string;
  options?: { value: string; label: string }[];
}

export interface ConnectableApp {
  id: string;
  name: string;
  /** The word it is found under, such as "Messages". */
  kind: string;
  /** What people get from it, in one short sentence. */
  description: string;
  /** The logo of the app, as SVG shapes on a 24 by 24 grid. */
  mark: ReactNode;
  /** The color of the company. The logo is white on it, unless its shapes have their own fill. */
  color?: string;
  /** A soft color, for an app without its own. */
  tint?: keyof typeof tints;
  /** What the app gets from you, in plain words. */
  gets: string[];
  /** What the app may do in your product. */
  may: string[];
  /** What it never sees or does. The first thing people worry about. */
  never: string;
  settings: AppSetting[];
  /** For something without a sign-in, such as a webhook: what to say before, on the button and while waiting. */
  visit?: { before: string; button: string; waiting: string };
  /** What no longer happens after it is disconnected. */
  stops: string[];
  /** What is still there after it is disconnected. */
  stays: string;
}

export type SettingValue = string | boolean;

export interface Connection {
  /** Who connected it. */
  by: string;
  /** When, in words, such as "3 March 2026". */
  since: string;
  /** The account at the other app, so people know which one it is. */
  account: string;
  /** What is wrong, when it lost its connection. */
  problem?: string;
  values: Record<string, SettingValue>;
}

const tints = {
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
  orange: "bg-orange-soft text-orange-ink",
  red: "bg-red-soft text-red-ink",
  pink: "bg-pink-soft text-pink-ink",
  purple: "bg-purple-soft text-purple-ink",
  teal: "bg-teal-soft text-teal-ink",
};

export function AppMark({ app, className }: { app: Pick<ConnectableApp, "mark" | "tint" | "color">; className?: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: app.color }}
      className={cn("grid size-10 shrink-0 place-items-center rounded-lg [&_svg]:size-5.5", app.color ? "text-white inset-ring inset-ring-white/15" : tints[app.tint ?? "blue"], className)}
    >
      <svg viewBox="0 0 24 24" fill="currentColor">
        {app.mark}
      </svg>
    </span>
  );
}

export type LinkState = "apart" | "waiting" | "broken" | "together";

// The dots walk only while people are at the other app.
const css = `
@keyframes connect-apps-walk { to { stroke-dashoffset: -20 } }
[data-link] path { transition: stroke-dashoffset 500ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms, translate 300ms cubic-bezier(0.16, 1, 0.3, 1) }
[data-link] [data-dots] { stroke-dasharray: 0.01 10 }
[data-link=waiting] [data-dots] { animation: connect-apps-walk 900ms linear infinite }
[data-link=together] [data-dots], [data-link=broken] [data-dots] { opacity: 0 }
[data-link] [data-line] { stroke-dasharray: 1; stroke-dashoffset: 1 }
[data-link=together] [data-line] { stroke-dashoffset: 0 }
[data-link] [data-half] { opacity: 0 }
[data-link=broken] [data-half] { opacity: 1 }
[data-link=broken] [data-half=start] { translate: -5px 0 }
[data-link=broken] [data-half=end] { translate: 5px 0 }
@media (prefers-reduced-motion: reduce) { [data-link] path { transition: none; animation: none !important } }
`;

/** Your product and the other app, with the line between them. The words next to it say the same. */
export function LinkPicture({ app, owner, state }: { app: ConnectableApp; owner: string; state: LinkState }) {
  return (
    <div aria-hidden="true" className="flex items-center justify-center rounded-xl bg-muted px-4 py-6 sm:-mx-4 sm:rounded-t-2xl sm:rounded-b-none sm:pt-14 sm:pb-10">
      <style href="connect-apps" precedence="default">
        {css}
      </style>
      <span className="grid size-14 place-items-center rounded-2xl bg-primary text-2xl font-semibold text-primary-foreground">{owner[0]}</span>
      <svg
        data-link={state}
        viewBox="0 0 100 24"
        className={cn("h-6 w-25 transition-colors duration-300", state === "together" ? "text-success" : state === "broken" ? "text-destructive" : "text-muted-foreground")}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      >
        <path data-dots="" d="M15 12h71" />
        <path data-line="" d="M13 12h74" pathLength="1" />
        <path data-half="start" d="M18 12h24" />
        <path data-half="end" d="M58 12h24" />
      </svg>
      <AppMark app={app} className="size-14 rounded-2xl [&_svg]:size-8" />
    </div>
  );
}
