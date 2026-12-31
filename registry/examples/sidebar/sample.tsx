import type { ReactNode } from "react";
import type { SidebarLink } from "@/components/presets/sidebar";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export const user = { name: "Lena Hoff", email: "lena@presets.example" };

type State = "Building" | "Needs review" | "Live" | "Failed";
interface Deployment {
  id: string;
  title: string;
  project: string;
  by: string;
  /** For agents. People have the letters of their name. */
  logo?: ReactNode;
  branch: string;
  state: State;
  /** How long it took to build, in seconds. */
  seconds: number;
}

const claude = { by: "Claude Code", logo: <AppLogo app="claude-code" /> };
const codex = { by: "Codex", logo: <AppLogo app="codex" /> };
const cursor = { by: "Cursor", logo: <AppLogo app="cursor" /> };

/** The newest come first. */
export const deployments: Deployment[] = [
  { id: "2318", title: "Keep the cart when people sign in", project: "web", by: "Owen Adams", branch: "fix/cart", state: "Building", seconds: 48 },
  { id: "2317", title: "Update the date library", project: "web", ...claude, branch: "agent/dates", state: "Needs review", seconds: 94 },
  { id: "2316", title: "Import up to 50,000 rows", project: "api", by: "Paige Nash", branch: "import", state: "Needs review", seconds: 131 },
  { id: "2315", title: "Add tests for refunds", project: "api", ...codex, branch: "agent/refund-tests", state: "Needs review", seconds: 127 },
  { id: "2314", title: "Faster search in the member list", project: "web", by: "Sam Ortiz", branch: "main", state: "Live", seconds: 88 },
  { id: "2313", title: "Passkeys on the sign-in page", project: "web", by: "Lena Hoff", branch: "main", state: "Live", seconds: 91 },
  { id: "2312", title: "Try the new queue", project: "worker", by: "Owen Adams", branch: "queue", state: "Failed", seconds: 23 },
  { id: "2311", title: "Fix three broken links", project: "docs", ...cursor, branch: "main", state: "Live", seconds: 41 },
  { id: "2310", title: "Write times in the zone of the team", project: "api", by: "Paige Nash", branch: "main", state: "Live", seconds: 118 },
  { id: "2309", title: "Page about webhooks", project: "docs", by: "Sam Ortiz", branch: "main", state: "Live", seconds: 39 },
  { id: "2308", title: "Smaller pictures on the home page", project: "web", ...claude, branch: "main", state: "Live", seconds: 86 },
  { id: "2307", title: "Send receipts again when email fails", project: "worker", by: "Owen Adams", branch: "main", state: "Live", seconds: 64 },
];

export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Deployments", href: "#deployments", group: "Build", count: deployments.filter(({ state }) => state === "Needs review").length, icon: "M12 15V4M7.5 8.5 12 4l4.5 4.5M4 14v6h16v-6" },
  { label: "Projects", href: "#projects", group: "Build", icon: "M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9" },
  { label: "Agents", href: "#agents", group: "Build", icon: "M6 8h12v10H6zM12 8V4.5M9.5 12.5v1M14.5 12.5v1M3 12v3M21 12v3" },
  { label: "Logs", href: "#logs", group: "Watch", icon: "M5 6h14M5 10h9M5 14h14M5 18h6" },
  { label: "Usage", href: "#usage", group: "Watch", icon: "M5 20V11M12 20V4M19 20v-6" },
  { label: "Alerts", href: "#alerts", group: "Watch", icon: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5h4" },
];

export const bottomLinks: SidebarLink[] = [
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
  { label: "Help", href: "#help", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.8v.1" },
];
