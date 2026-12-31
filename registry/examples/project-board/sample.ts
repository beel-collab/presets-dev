import type { Milestone, Project, Update } from "@/components/presets/project-board-state";
import type { SidebarLink } from "@/components/presets/sidebar";

// Sample content: a team that helps new customers move their software to Presets.
export const today = "2027-03-17";
export const leads = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz", "Mira Solberg"];

const plan = (done: number, all: [string, string][]): Milestone[] => all.map(([name, due], index) => ({ id: `${index}`, name, due, done: index < done }));
const note = (person: string, date: string, text: string): Update => ({ id: `${person} ${date}`, person, date, text });

export const sampleProjects: Project[] = [
  {
    id: "fjord",
    name: "Online banking, new version",
    client: "Fjord Bank",
    lead: "Sam Ortiz",
    milestones: plan(4, [["First call", "2026-10-12"], ["Plan", "2026-11-20"], ["Security check", "2027-01-15"], ["Test version", "2027-02-12"], ["Data moved", "2027-03-03"], ["Load test", "2027-03-10"]]),
    updates: [note("Sam Ortiz", "2027-03-15", "The last export is still missing. The bank promised it for Friday. The load test can be on the Tuesday after."), note("Lena Hoff", "2027-03-04", "The test version is up and fast. The rules for sign-in come next week.")],
  },
  {
    id: "shaw",
    name: "Patient app with video calls",
    client: "Shaw Health",
    lead: "Paige Nash",
    milestones: plan(3, [["First call", "2026-11-05"], ["Privacy check", "2026-12-04"], ["Plan", "2027-01-22"], ["Contract", "2027-03-05"], ["Test version", "2027-04-23"], ["Data moved", "2027-05-14"], ["Go live", "2027-05-28"]]),
    updates: [note("Paige Nash", "2027-03-11", "Their lawyers want one more page about backups. I send it tomorrow and then we wait again.")],
  },
  {
    id: "osborn",
    name: "Delivery tracking with live maps",
    client: "Osborn Logistics",
    lead: "Owen Adams",
    milestones: plan(2, [["Workshop with drivers", "2027-01-19"], ["Plan", "2027-02-19"], ["Map service chosen", "2027-03-12"], ["Test version", "2027-04-02"], ["Go live", "2027-04-16"]]),
    updates: [note("Owen Adams", "2027-03-16", "The first map service has no offline mode. I found another one for the same price, they decide on Thursday.")],
  },
  {
    id: "harbor",
    name: "Monthly reports, part two",
    client: "Harbor Finance",
    lead: "Lena Hoff",
    milestones: plan(5, [["First call", "2026-08-20"], ["Plan", "2026-10-30"], ["Security check", "2026-12-18"], ["Test version", "2027-02-05"], ["Data moved", "2027-03-12"], ["Training", "2027-04-09"], ["Load test", "2027-04-30"], ["Go live", "2027-05-22"]]),
    updates: [note("Lena Hoff", "2027-03-12", "All reports are moved. The training is in three groups on April 6."), note("Sam Ortiz", "2027-02-26", "Twice the usual traffic last week, but the new servers held.")],
  },
  {
    id: "adams",
    name: "New sign-in for the web shop",
    client: "Adams Software",
    lead: "Owen Adams",
    milestones: plan(2, [["First call", "2027-01-28"], ["Accounts checked", "2027-02-24"], ["Test version", "2027-03-29"], ["Go live", "2027-04-07"]]),
    updates: [note("Owen Adams", "2027-03-09", "Their team tests with us for one whole week, so we can fix things on the same day.")],
  },
  {
    id: "nordlys",
    name: "Design files with an AI search",
    client: "Nordlys Studio",
    lead: "Paige Nash",
    milestones: plan(1, [["First call", "2027-02-18"], ["First demo", "2027-03-19"], ["Plan", "2027-04-16"], ["Test version", "2027-06-07"], ["Data moved", "2027-06-25"], ["Go live", "2027-07-02"]]),
    updates: [],
  },
  {
    id: "brandt",
    name: "One dashboard for 48 plants",
    client: "Brandt Energy",
    lead: "Mira Solberg",
    milestones: plan(3, [["First call", "2026-11-26"], ["Plan", "2027-01-29"], ["Contract", "2027-02-26"], ["Region north", "2027-04-20"], ["Region west", "2027-06-15"], ["Region south", "2027-08-10"], ["Handover", "2027-08-27"]]),
    updates: [note("Mira Solberg", "2027-03-08", "Brandt said yes to our price. We start with the north after Easter.")],
  },
  {
    id: "lumen",
    name: "Support agent for the help page",
    client: "Lumen Labs",
    lead: "Lena Hoff",
    milestones: plan(3, [["First call", "2027-01-12"], ["Plan", "2027-02-09"], ["Articles imported", "2027-03-01"], ["Test version", "2027-04-14"], ["Go live", "2027-04-28"]]),
    updates: [],
  },
  {
    id: "freight",
    name: "Invoices that are read by an agent",
    client: "Kestrel Freight",
    lead: "Sam Ortiz",
    milestones: plan(1, [["Test with 50 files", "2027-03-02"], ["Plan", "2027-03-30"], ["Security check", "2027-05-11"], ["Go live", "2027-07-16"]]),
    updates: [note("Sam Ortiz", "2027-03-03", "Good news from the test: 49 of 50 files were read right, so no extra step.")],
  },
  {
    id: "campus",
    name: "Course pages for the university",
    client: "Linden University",
    lead: "Paige Nash",
    isPaused: true,
    milestones: plan(2, [["First call", "2026-09-15"], ["Plan", "2026-11-13"], ["Test version", "2027-02-01"], ["Go live", "2027-03-15"]]),
    updates: [note("Paige Nash", "2027-01-20", "Exams run until July. We go on in August.")],
  },
  {
    id: "status",
    name: "Status page for all services",
    client: "Fjord Bank",
    lead: "Owen Adams",
    milestones: plan(4, [["First call", "2026-10-06"], ["Plan", "2026-11-10"], ["Test version", "2027-01-20"], ["Go live", "2027-02-17"]]),
    updates: [note("Owen Adams", "2027-02-17", "Live since this morning, on the day we planned. The bank is happy.")],
  },
  {
    id: "keys",
    name: "API keys with an end date",
    client: "Lumen Labs",
    lead: "Lena Hoff",
    milestones: plan(3, [["First call", "2027-01-07"], ["Test version", "2027-02-22"], ["Go live", "2027-03-05"]]),
    updates: [],
  },
];

// The menu of the app. An icon is an SVG path on a 24 by 24 grid.
export const links: SidebarLink[] = [
  { label: "Overview", href: "#overview", icon: "M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z" },
  { label: "Projects", href: "#projects", icon: "M3 6h6l2 2.5h10V19H3z" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
  { label: "Support", href: "#support", icon: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h3v6H5.5A1.5 1.5 0 0 1 4 17.5zM20 13h-3v6h1.5a1.5 1.5 0 0 0 1.5-1.5z" },
  { label: "Invoices", href: "#invoices", icon: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" },
  { label: "Settings", href: "#settings", icon: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" },
];
