import { createElement } from "react";
import { addDays } from "@/components/presets/calendar-dates";
import type { Page, Workspace } from "@/components/presets/app-sidebar-content";
import type { Contact, Deal, Entry, EntryKind } from "@/components/presets/contacts-state";
import { PresetsLogo } from "@/registry/examples/logos/presets";

// Sample content. The customers use software from a small company.
export const today = "2026-03-11";
/** The person who is signed in. */
export const user = { name: "Lena Hoff", email: "lena@presets.example" };
const me = user.name;
export const colleagues = [me, "Maya Lind", "Erik Solberg"];

type Line = [kind: EntryKind, date: string, text: string, by?: string];
const history = (id: string, lines: Line[]): Entry[] => lines.map(([kind, date, text, by = me], index) => ({ id: `${id}-h${index}`, kind, date, text, by }));
const deals = (id: string, list: [title: string, dollars: number, stage: Deal["stage"]][]): Deal[] => list.map(([title, dollars, stage], index) => ({ id: `${id}-d${index}`, title, amount: dollars * 100, stage }));

const known: Contact[] = [
  {
    id: "paige",
    name: "Paige Nash",
    job: "Head of engineering",
    company: "Lumen Labs",
    email: "paige@lumen.example",
    phone: "+351 21 555 0143",
    place: "Lisbon, Portugal",
    owner: me,
    next: { text: "Call about the yearly plan", due: "2026-03-11" },
    deals: deals("paige", [["Team plan, 48 seats for a year", 18400, "Offer sent"], ["Help with the move", 5200, "Talking"]]),
    history: history("paige", [
      ["email", "2026-03-09", "Sent the offer for 48 seats. Finance looks at it on Tuesday."],
      ["meeting", "2026-03-03", "Showed how agents open pull requests and wait for a review. The main question was who can approve a deploy."],
      ["note", "2026-03-03", "Their old contract ends on May 4. Everyone has to be moved two weeks before."],
      ["call", "2026-02-18", "Two more teams join this spring and want the same setup.", "Maya Lind"],
      ["deal", "2025-11-20", "Won: Team plan for the office in Porto, $6,300"],
      ["email", "2025-11-02", "Asked for a test account with sample data."],
    ]),
  },
  {
    id: "owen",
    name: "Owen Adams",
    job: "Founder",
    company: "Adams Software",
    email: "owen@adams.example",
    phone: "+47 22 55 01 87",
    place: "Oslo, Norway",
    owner: me,
    next: { text: "Send the offer for 40 seats", due: "2026-03-09" },
    deals: deals("owen", [["Team plan, 40 seats", 9600, "Talking"]]),
    history: history("owen", [["call", "2026-03-06", "Needs 40 seats before the summer, and a price for 60."], ["note", "2026-02-11", "Best time to call is before 10."]]),
  },
  {
    id: "tomas",
    name: "Tomas Berg",
    job: "IT manager",
    company: "Fjord Bank",
    email: "tomas.berg@fjordbank.example",
    phone: "+47 55 55 01 22",
    place: "Bergen, Norway",
    owner: "Erik Solberg",
    next: { text: "Send the security papers", due: "2026-03-12" },
    deals: deals("tomas", [["Company plan, 310 seats", 74000, "Agreed"]]),
    history: history("tomas", [["meeting", "2026-02-27", "They choose between us and one other company. Security has the last word.", "Erik Solberg"]]),
  },
  {
    id: "holly",
    name: "Holly Shaw",
    job: "Product lead",
    company: "Shaw Health",
    email: "holly@shawhealth.example",
    phone: "+1 617 555 0110",
    place: "Boston, United States",
    owner: "Maya Lind",
    next: { text: "Ask how the first month went", due: "2026-03-13" },
    deals: [],
    history: history("holly", [["deal", "2026-01-30", "Won: Team plan, 12 seats, $3,900", "Maya Lind"]]),
  },
  {
    id: "noah",
    name: "Noah Lindqvist",
    job: "Partner",
    company: "Nordlys Studio",
    email: "noah@nordlys.example",
    phone: "+46 8 555 014 30",
    place: "Stockholm, Sweden",
    owner: me,
    next: { text: "Show the new import", due: "2026-03-18" },
    deals: deals("noah", [["Team plan, 32 seats", 12800, "Talking"], ["Two days of training", 4100, "Offer sent"]]),
    history: history("noah", [["email", "2026-03-04", "Sent the list of their projects: 14 to move."]]),
  },
  {
    id: "alice",
    name: "Alice Osborn",
    job: "Operations lead",
    company: "Osborn Logistics",
    email: "alice@osborn.example",
    phone: "+1 212 555 0176",
    place: "New York, United States",
    owner: me,
    next: { text: "Send a price for the API", due: "2026-03-10" },
    deals: deals("alice", [["API, 2 million calls a month", 7200, "Talking"]]),
    history: history("alice", [["call", "2026-03-08", "Wants only the API, no seats. They go live on June 20."]]),
  },
  { id: "paige-2", name: "P. Nash", job: "", company: "Lumen", email: "paige@lumen.example", phone: "", place: "Lisbon", owner: "Maya Lind", deals: [], history: history("paige-2", [["note", "2025-09-14", "Met at a conference in Lisbon. Leads all their engineers.", "Maya Lind"]]) },
  { id: "tomas-2", name: "Tomas Berg", job: "IT", company: "Fjord Bank Bergen", email: "it@fjordbank.example", phone: "+47 5555 0122", place: "Bergen, Norway", owner: "Erik Solberg", deals: deals("tomas-2", [["3 more seats", 640, "Agreed"]]), history: history("tomas-2", [["email", "2026-01-12", "Asked for three more seats.", "Erik Solberg"]]) },
];

// The rest is made up by counting, so the list has the size of a real one.
const first = ["Ada", "Ben", "Clara", "David", "Ella", "Felix", "Greta", "Hugo", "Ines", "Jonas", "Kate", "Lucas", "Molly", "Nora", "Oscar", "Paula", "Quinn", "Rosa", "Sam", "Tara", "Ursula", "Vera", "Wim", "Yvonne", "Zoe"];
const surnames = ["Abbott", "Brandt", "Castro", "Dahl", "Eriksen", "Fontaine", "Gallo", "Haas", "Irwin", "Jansen", "King", "Lopez", "Moreau", "Novak", "Ortiz", "Parker", "Rossi", "Silva", "Taylor", "Weber"];
const names = ["Harbor", "Atlas", "Corner", "Signal", "Vector", "Station", "River", "North", "Summit", "Copper"];
const kinds = ["Labs", "Software", "Health", "Systems", "Studio", "Finance", "Logistics"];
const places = ["Oslo, Norway", "Berlin, Germany", "Lisbon, Portugal", "Toronto, Canada", "Milan, Italy", "Copenhagen, Denmark", "Lyon, France"];
const jobs = ["Founder", "Developer", "Product manager", "Head of engineering", "Designer"];
const steps = ["Send the release notes", "Ask how the trial goes", "Call about the offer", "Show the new import"];

const others = Array.from({ length: 2392 }, (_, index): Contact => {
  // A big prime step mixes the words, and no name meets the same company twice.
  const mix = (index * 7919) % 35_000;
  const name = `${first[mix % 25]} ${surnames[Math.floor(mix / 25) % 20]}`;
  const company = `${names[Math.floor(mix / 500) % 10]} ${kinds[Math.floor(mix / 5000)]}`;
  const id = `c${index}`;
  const contacted = addDays(today, -((index * 13) % 400) - 3);
  return {
    id,
    name,
    company,
    job: jobs[mix % jobs.length],
    email: `${name.split(" ")[0].toLowerCase()}.${index}@${company.toLowerCase().replace(" ", "")}.example`,
    phone: `+49 30 555 ${String(10000 + index).slice(1)}`,
    place: places[(index * 3) % places.length],
    owner: colleagues[index % 3],
    next: index % 9 === 4 ? undefined : { text: steps[index % steps.length], due: addDays(today, 2 + ((index * 97) % 365)) },
    deals: index % 4 === 0 ? deals(id, [["More seats", 800 + ((index * 370) % 9000), "Talking"]]) : [],
    history: history(id, [["email", contacted, "Asked for a trial account."], ["note", addDays(contacted, -40), "Found us through a friend."]]),
  };
});

export const contacts: Contact[] = [...known, ...others];

export const workspaces: Workspace[] = [
  {
    id: "presets",
    name: "Presets",
    logo: createElement(PresetsLogo),
    favorites: ["launch", "import"],
    projects: [
      { id: "launch", label: "Launch 4.2", href: "#launch", done: 0.7 },
      { id: "import", label: "Import from CSV", href: "#import", done: 0.35 },
      { id: "passkeys", label: "Passkeys", href: "#passkeys", done: 0.1 },
      { id: "search", label: "Faster search", href: "#search", done: 1 },
      { id: "docs", label: "New docs", href: "#docs", done: 0.5 },
    ],
  },
  {
    id: "weber",
    name: "Weber Studio",
    favorites: [],
    projects: [
      { id: "site", label: "New website", href: "#site", done: 0.85 },
      { id: "app", label: "Phone app", href: "#app", done: 0.2 },
    ],
  },
];

export const pages: Page[] = [
  { label: "Inbox", href: "#inbox", icon: "M4 5h16v14H4zM4 13h4.5l1.5 2.5h4l1.5-2.5H20" },
  { label: "My work", href: "#my-work", icon: "M5 6.5l1.5 1.5L9 5M5 13.5l1.5 1.5L9 12M12.5 7H20M12.5 14H20M12.5 20H20M5.5 20H7" },
  { label: "Calendar", href: "#calendar", icon: "M4 6h16v14H4zM4 10.5h16M8.5 3.5V7M15.5 3.5V7" },
  { label: "Customers", href: "#customers", icon: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.3a3.5 3.5 0 0 1 0 6.4M18.5 15c2 .8 3 2.5 3 5" },
];
