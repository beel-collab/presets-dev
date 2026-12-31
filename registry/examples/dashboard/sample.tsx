import type { SidebarLink } from "@/components/presets/sidebar";
import { AppLogo } from "@/registry/examples/logos/app-logo";
import type { DashboardActivity } from "@/components/presets/dashboard";
import type { Invoice } from "@/components/presets/dashboard-invoices";
import type { DashboardRange } from "@/components/presets/dashboard-overview";

// Sample content: a software company, the tools it pays for and its AI agents. All numbers are made up.
const models = (...runs: number[]) =>
  (
    [
      ["Claude", "claude"],
      ["GPT", "openai"],
      ["Gemini", "gemini"],
      ["Mistral", "mistral"],
    ] as const
  ).map(([label, app], index) => ({ label, icon: <AppLogo app={app} />, value: runs[index] }));
const stats = (revenue: [number, number], customers: [number, number], runs: [number, number], churn: [number, number]) => [
  { label: "Revenue", value: revenue[0], before: revenue[1], format: { style: "currency", currency: "USD", maximumFractionDigits: 0 } as const },
  { label: "Active customers", value: customers[0], before: customers[1] },
  { label: "Agent runs", value: runs[0], before: runs[1], format: { notation: "compact", maximumFractionDigits: 1 } as const },
  { label: "Churn rate", value: churn[0], before: churn[1], format: { style: "percent", minimumFractionDigits: 1 } as const, lessIsBetter: true },
];

export const ranges: DashboardRange[] = [
  {
    name: "Week",
    stats: stats([41890, 38840], [1284, 1271], [96400, 91200], [0.004, 0.005]),
    models: models(43600, 28300, 16100, 8400),
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    revenue: [6480, 6940, 6670, 7210, 6650, 4090, 3850],
    previous: [6170, 6140, 6320, 6430, 6260, 3840, 3680],
  },
  {
    name: "Month",
    stats: stats([184200, 163900], [1284, 1198], [412800, 361500], [0.018, 0.023]),
    models: models(186300, 121400, 68900, 36200),
    labels: ["Dec 4", "Dec 7", "Dec 10", "Dec 13", "Dec 16", "Dec 19", "Dec 22", "Dec 25", "Dec 28"],
    revenue: [14200, 17600, 16900, 20300, 18800, 22900, 21400, 25600, 26500],
    previous: [15100, 14300, 16800, 17200, 19400, 18100, 20600, 19800, 22600],
  },
  {
    name: "Year",
    stats: stats([1866400, 1402700], [1284, 861], [3920000, 1740000], [0.021, 0.029]),
    models: models(1764000, 1137000, 666000, 353000),
    labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    revenue: [131200, 134800, 141100, 143600, 149900, 153200, 157400, 163100, 168800, 175200, 163900, 184200],
    previous: [98100, 101300, 104800, 107200, 111400, 114100, 117700, 121600, 125900, 131400, 134800, 134400],
  },
];

export const invoices: Invoice[] = [
  { id: 1046, company: "AWS", icon: <AppLogo app="aws" />, amount: 6412.8, status: "Open", due: "2027-01-11" },
  { id: 1045, company: "Vercel", icon: <AppLogo app="vercel" />, amount: 1240, status: "Open", due: "2027-01-08" },
  { id: 1044, company: "GitHub", icon: <AppLogo app="github" />, amount: 1512, status: "Paid", due: "2027-01-04" },
  { id: 1043, company: "Figma", icon: <AppLogo app="figma" />, amount: 675, status: "Overdue", due: "2026-12-18" },
  { id: 1042, company: "Slack", icon: <AppLogo app="slack" />, amount: 1050, status: "Paid", due: "2026-12-15" },
  { id: 1041, company: "Google", icon: <AppLogo app="google" />, amount: 864, status: "Paid", due: "2026-12-11" },
  { id: 1040, company: "Linear", icon: <AppLogo app="linear" />, amount: 560, status: "Paid", due: "2026-12-08" },
  { id: 1039, company: "Notion", icon: <AppLogo app="notion" />, amount: 480, status: "Paid", due: "2026-12-04" },
  { id: 1038, company: "Cloudflare", icon: <AppLogo app="cloudflare" />, amount: 318.4, status: "Paid", due: "2026-12-02" },
];

export const activity: DashboardActivity[] = [
  { person: "Claude Code", icon: <AppLogo app="claude-code" />, text: "opened #482 to fix the sign-in redirect", when: "12 minutes ago" },
  { person: "Paige Nash", text: "paid the GitHub invoice", when: "1 hour ago" },
  { person: "Owen Adams", text: "deployed v4.12.0 to production", when: "3 hours ago" },
  { person: "Cursor", icon: <AppLogo app="cursor" />, text: "finished the tests for Billing migration", when: "Yesterday" },
  { person: "Lena Hoff", text: "connected Slack to the support agent", when: "Yesterday" },
  { person: "GitHub Copilot", icon: <AppLogo app="github-copilot" />, text: "reviewed 6 pull requests", when: "Yesterday" },
  { person: "Sam Ortiz", text: "raised the run limit to 500K", when: "2 days ago" },
];

export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Support", href: "#support", icon: "M4 5h16v11h-8l-4 4v-4H4z", count: 8 },
  { group: "Billing", label: "Subscriptions", href: "#subscriptions", icon: "M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5" },
  { group: "Billing", label: "Invoices", href: "#invoices", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { group: "Billing", label: "Usage", href: "#usage", icon: "M4 20V10M10 20V4M16 20v-7M21 20H3" },
  { group: "Platform", label: "Agents", href: "#agents", icon: "M5 8h14v11H5zM12 8V4.5M9 13h.01M15 13h.01M9.5 16h5" },
  { group: "Platform", label: "Deployments", href: "#deployments", icon: "M12 20V6M6 11.5 12 5.5l6 6" },
  { group: "Platform", label: "API keys", href: "#api-keys", icon: "M10.5 13.5 3.5 20.5M6 18l2 2M19 9a5 5 0 1 1-10 0 5 5 0 0 1 10 0Z" },
];

export const bottomLinks: SidebarLink[] = [
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];
