import { firstQuery, longest, makeReport, type Query, type Report, type Visit } from "@/components/presets/analytics-report";
import type { SidebarLink } from "@/components/presets/sidebar";

// Sample content: half a year of visits to the website of a software company.
type Weights = [name: string, weight: number][];
const sources: Weights = [["Google", 34], ["Typed the address", 21], ["GitHub", 15], ["AI assistants", 9], ["Newsletter", 4], ["YouTube", 4], ["Paid ads", 5], ["devnotes.example", 7], ["Email signature", 1]];
const countries: Weights = [["United States", 32], ["Germany", 16], ["India", 14], ["United Kingdom", 11], ["Canada", 8], ["Netherlands", 7], ["Brazil", 6], ["Sweden", 4], ["Japan", 2]];
const devices: Weights = [["Computer", 68], ["Phone", 28], ["Tablet", 4]];
const times: Weights = [["Morning", 28], ["Midday", 21], ["Afternoon", 29], ["Evening", 17], ["Night", 5]];
/** On Saturday and Sunday people come later. */
const weekendTimes: Weights = [["Morning", 14], ["Midday", 25], ["Afternoon", 26], ["Evening", 29], ["Night", 6]];
const pages: Weights = [["Home page", 28], ["Pricing", 20], ["Docs: Quick start", 18], ["Docs: API", 14], ["Changelog", 8], ["Blog: Agents in review", 7], ["Templates", 9], ["Security", 4], ["Customers", 4], ["About us", 3]];
const products: [name: string, weight: number, price: number, page: string][] = [
  ["Team plan, 1 month", 30, 4900, "Pricing"],
  ["Extra seat", 24, 1200, "Pricing"],
  ["Team plan, 1 year", 14, 49000, "Pricing"],
  ["Build time, 1,000 minutes", 21, 1000, "Docs: Quick start"],
  ["API calls, 1 million", 16, 2500, "Docs: API"],
  ["Agent runs, 500", 13, 3000, "Docs: API"],
  ["Extra storage, 100 GB", 8, 800, "Pricing"],
  ["Own domain for email", 5, 600, "Templates"],
];

/** How much more or less these people buy. */
const eager: Record<string, number> = { Newsletter: 2.4, "Typed the address": 1.6, "AI assistants": 1.3, YouTube: 0.4 };
/** How many extra people came from the blog, by days ago. */
const guests: Record<number, number> = { 11: 260, 10: 170, 9: 80, 8: 30 };

/** Random numbers that are the same every time, also on the server. */
function makeRandom(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function makeVisits() {
  const random = makeRandom(7);
  const pick = (list: Weights) => {
    let left = random() * list.reduce((sum, [, weight]) => sum + weight, 0);
    return (list.find(([, weight]) => (left -= weight) < 0) ?? list[0])[0];
  };
  const visits: Visit[] = [];

  function visit(ago: number, more: Partial<Visit> = {}) {
    const seen = new Set(more.pages ?? [pick(pages)]);
    const source = more.source ?? pick(sources);
    const device = more.device ?? pick(devices);
    while (random() < 0.55 && seen.size < 5) seen.add(pick(pages));
    // People who know the product buy more. Phones are for looking around.
    const chance = 0.03 * (eager[source] ?? 1) * (device === "Computer" ? 1.7 : 0.8) * (more.source ? 0.35 : 1);
    const bought: Visit["bought"] = [];
    if (random() < chance) {
      const names: Weights = products.map(([name, weight]) => [name, weight]);
      for (const name of new Set([pick(names), ...(random() < 0.35 ? [pick(names)] : [])])) {
        const [, , price, page] = products.find(([one]) => one === name) ?? products[0];
        seen.add(page);
        bought.push({ name, amount: price * (random() < 0.12 ? 2 : 1) });
      }
      seen.add("Cart");
    } else if (random() < 0.05) {
      // Some open the cart and leave.
      seen.add("Cart");
    }
    visits.push({ ago, source, device, country: pick(countries), time: pick(ago % 7 < 2 ? weekendTimes : times), pages: [...seen], bought, ...(more.country && { country: more.country }) });
  }

  for (let ago = 0; ago < longest * 2; ago++) {
    // Work days are strong, and the site grows a little every week.
    const week = [0.62, 0.66, 1.05, 1.16, 1.2, 1.18, 1.12][ago % 7];
    const count = Math.round((165 - ago * 0.5) * week * (0.9 + random() * 0.2));
    for (let index = 0; index < count; index++) visit(ago);
    // The newsletter goes out every four weeks.
    if (ago % 28 === 5) for (let index = 0; index < 70; index++) visit(ago, { source: "Newsletter" });
    // A blog wrote about the product. This is the peak that people can find in the chart.
    for (let index = 0; index < (guests[ago] ?? 0); index++) visit(ago, { source: "devnotes.example", pages: ["Blog: Agents in review"], country: random() < 0.7 ? "United States" : undefined, device: random() < 0.75 ? "Computer" : undefined });
  }
  return visits;
}

export const sampleVisits = makeVisits();

// Stands in for your server.
export async function loadReport(query: Query): Promise<Report> {
  return makeReport(sampleVisits, query, longest);
}

/** Load the first report on the server and pass it to the page, so people never see an empty one. */
export const firstReport = makeReport(sampleVisits, firstQuery, longest);

// The menu of the app. An icon is an SVG path on a 24 by 24 grid.
export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Analytics", href: "#analytics", icon: "M4 20V4M4 20h16M8.5 16v-4M13 16V8M17.5 16v-6" },
  { label: "Projects", href: "#projects", icon: "M3 6h6l2 2.5h10V19H3z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Invoices", href: "#invoices", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];
