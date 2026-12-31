import type { Colleague, Place, Reach } from "@/components/presets/directory-people";

// Sample content: 142 made-up people of a software company with four offices.

/** A Wednesday. Toronto already has summer time and Oslo does not, so they are 5 hours apart and not 6. */
export const now = "2026-03-11T14:20:00Z";
export const me = "tuva";

export const places: Place[] = [
  { id: "oslo", name: "Oslo", country: "Norway", zone: "Europe/Oslo" },
  { id: "lisbon", name: "Lisbon", country: "Portugal", zone: "Europe/Lisbon" },
  { id: "toronto", name: "Toronto", country: "Canada", zone: "America/Toronto" },
  { id: "singapore", name: "Singapore", country: "Singapore", zone: "Asia/Singapore" },
];

const phones: Record<string, string> = { oslo: "+47 5555 0", lisbon: "+351 21 555 0", toronto: "+1 416 555 0", singapore: "+65 5550 0" };
const languages: Record<string, string> = { oslo: "Norwegian", lisbon: "Portuguese", toronto: "French", singapore: "Mandarin" };

type Written = Pick<Colleague, "id" | "name" | "title" | "team" | "place" | "knows"> & Partial<Colleague>;

const written: Written[] = [
  { id: "maren", name: "Maren Holt", title: "Managing director", team: "Leadership", place: "oslo", about: "Where the company is going. My door is open on Fridays.", knows: ["Norwegian", "board meetings", "press"] },
  { id: "ines", name: "Ines Duarte", title: "Head of design", team: "Design", place: "lisbon", boss: "maren", about: "How the product looks and feels, and what comes next.", knows: ["Portuguese", "Spanish", "design systems", "Figma"] },
  { id: "rui", name: "Rui Figueira", title: "Design engineer", team: "Design", place: "lisbon", boss: "ines", about: "Our components. Send me a screenshot when something looks off.", knows: ["Portuguese", "React", "CSS", "accessibility"] },
  { id: "freya", name: "Freya Sandvik", title: "User researcher", team: "Design", place: "oslo", boss: "ines", about: "What people try to do, and where they get stuck.", knows: ["Norwegian", "interviews", "surveys"], away: { until: "2026-03-16", ask: "rui" } },
  { id: "jonas", name: "Jonas Lindqvist", title: "Head of engineering", team: "Engineering", place: "oslo", boss: "maren", about: "What we build, who builds it, and by when.", knows: ["Swedish", "Norwegian", "architecture", "planning"] },
  { id: "tuva", name: "Tuva Lien", title: "Backend engineer", team: "Engineering", place: "oslo", boss: "jonas", about: "The API, and the database behind it.", knows: ["Norwegian", "Postgres", "APIs"] },
  { id: "henry", name: "Henry Thorne", title: "Platform lead", team: "Engineering", place: "singapore", boss: "jonas", hours: ["08:30", "17:30"], about: "Deploys, servers and alerts. Ask me before a big release.", knows: ["Mandarin", "German", "Kubernetes", "on-call"] },
  { id: "amy", name: "Amy Young", title: "Head of sales", team: "Sales", place: "toronto", boss: "maren", about: "Large customers, and what they need before they sign.", knows: ["French", "Spanish", "contracts", "hiring"] },
  { id: "claire", name: "Claire Fontaine", title: "Account manager", team: "Sales", place: "toronto", boss: "amy", days: [1, 2, 3, 4], reach: "phone", about: "Our customers in Canada. I am often on the road, so call.", knows: ["French", "demos", "first aid"] },
  { id: "keith", name: "Keith Mason", title: "Head of growth", team: "Growth", place: "toronto", boss: "maren", about: "The website, and how people find us.", knows: ["French", "search", "numbers"] },
  { id: "mira", name: "Mira Keller", title: "Web engineer", team: "Growth", place: "lisbon", boss: "keith", about: "When something on the website breaks.", knows: ["Spanish", "payments", "accessibility"] },
  { id: "samuel", name: "Samuel Bolton", title: "Head of support", team: "Support", place: "toronto", boss: "maren", about: "What our customers tell us, good and bad.", knows: ["API questions", "refunds", "French"] },
  { id: "laura", name: "Laura Wells", title: "Head of AI", team: "AI", place: "singapore", boss: "maren", hours: ["08:30", "17:30"], about: "Our agents: what they may do, and how well they do it.", knows: ["Mandarin", "French", "evals", "prompts"] },
  { id: "erik", name: "Erik Nygaard", title: "Head of finance", team: "Finance", place: "oslo", boss: "maren", about: "Budgets, pay and bills.", knows: ["Norwegian", "budgets", "taxes"] },
  { id: "nancy", name: "Nancy Hughes", title: "Head of people", team: "People", place: "oslo", boss: "maren", about: "Your first day, your last day and all the ones between.", knows: ["German", "Norwegian", "visas", "hiring"] },
];

/** Who works with whom, and on what. It counts for both. */
const links: [string, string, string][] = [
  ["tuva", "freya", "Interviews with API users"],
  ["tuva", "henry", "Moving the database"],
  ["tuva", "erik", "What the servers cost"],
  ["ines", "rui", "The new checkout"],
  ["ines", "jonas", "What we build this quarter"],
  ["ines", "keith", "Pictures for the launch page"],
  ["rui", "henry", "Component previews"],
  ["rui", "freya", "Test of the new menu"],
  ["mira", "samuel", "The status page"],
  ["mira", "keith", "Sign-up in one step"],
  ["claire", "samuel", "Questions from large customers"],
  ["amy", "nancy", "Two people for Toronto"],
  ["laura", "jonas", "Agents that review code"],
  ["laura", "samuel", "Answers from the help agent"],
  ["maren", "erik", "The plan for next year"],
  ["maren", "nancy", "How we grow"],
];

const teams: { name: string; lead: string; count: number; places: string[]; titles: string[]; knows: string[] }[] = [
  { name: "Design", lead: "ines", count: 12, places: ["lisbon", "lisbon", "oslo"], titles: ["Product designer", "Design engineer", "Brand designer", "User researcher"], knows: ["Figma", "design systems", "icons", "motion", "interviews", "CSS"] },
  { name: "Engineering", lead: "jonas", count: 34, places: ["oslo", "singapore", "lisbon"], titles: ["Backend engineer", "Frontend engineer", "Platform engineer", "Test engineer"], knows: ["Postgres", "React", "Kubernetes", "TypeScript", "security", "on-call"] },
  { name: "Sales", lead: "amy", count: 20, places: ["toronto", "oslo", "lisbon"], titles: ["Account manager", "Sales engineer", "Account manager", "Partner manager"], knows: ["demos", "contracts", "security reviews", "sign language", "first aid", "pricing"] },
  { name: "Growth", lead: "keith", count: 14, places: ["toronto", "lisbon"], titles: ["Web engineer", "Content writer", "Video producer", "Data analyst"], knows: ["search", "numbers", "video", "payments", "translation", "SQL"] },
  { name: "Support", lead: "samuel", count: 18, places: ["toronto", "singapore", "oslo"], titles: ["Support engineer", "Support specialist", "Docs writer"], knows: ["API questions", "refunds", "sign language", "webhooks", "docs"] },
  { name: "AI", lead: "laura", count: 16, places: ["singapore", "oslo", "toronto"], titles: ["AI engineer", "Research engineer", "Data engineer"], knows: ["evals", "prompts", "Python", "search", "agents"] },
  { name: "Finance", lead: "erik", count: 7, places: ["oslo", "toronto"], titles: ["Accountant", "Payroll specialist", "Finance planner"], knows: ["budgets", "taxes", "spreadsheets", "pay"] },
  { name: "People", lead: "nancy", count: 6, places: ["oslo", "singapore"], titles: ["Hiring partner", "Office manager", "Trainer"], knows: ["hiring", "visas", "first aid", "training", "events"] },
];

const first = "Aida Bjørn Carla Daniel Ella Filip Grace Henrik Isabel Jakub Kaia Leo Megan Noah Oda Pedro Quinn Rosa Sven Teresa Ursula Vera Wendy Yvonne Zoe Anders Beatriz Charlie Dalia Emil Fiona Gustav Holly Ivar Joana Kevin Lily Mateus Nora Owen Petra Rafael".split(" ");
const last = "Aasen Barros Carter Dahl Eriksson Fraser Grant Haugen Ingram Jensen Keller Lopes Moreau Nilsen Osborn Pereira Quist Ramos Solberg Tavares Unger Vik Ward Young Zimmer Amaral Berg Costa Dupont Engen Fjeld Gagnon Hansen Iversen Jordan Knight Lund Mendes Nowak Olsen Pinto Roy Santos Turner Vega Wolff Ødegård".split(" ");
const projects = ["The new checkout", "Import from CSV", "Passkeys", "The launch in April", "Faster search", "The API docs", "Agents in review", "The phone app"];
const ways: Reach[] = ["chat", "email", "chat", "phone"];

/** Fills the company up to its real size. It gives the same people every time. */
function fillTeams() {
  const more: Written[] = [];
  for (const { name: team, lead, count, places, titles, knows } of teams) {
    const start = more.length;
    for (let i = 0; i < count; i++) {
      const at = more.length;
      const place = places[i % places.length];
      // Large teams have a few people between the lead and everybody else.
      const heads = count > 12 ? Math.ceil(count / 7) : 0;
      more.push({
        id: `p${at}`,
        name: `${first[(at * 11) % first.length]} ${last[(at * 17 + 5) % last.length]}`,
        title: i < heads ? `${titles[0]}, team lead` : titles[i % titles.length],
        team,
        place,
        boss: i < heads ? lead : heads ? `p${start + (i % heads)}` : lead,
        reach: ways[at % ways.length],
        knows: [...new Set([...(at % 3 ? [languages[place]] : []), knows[at % knows.length], knows[(at * 5 + 2) % knows.length]])],
        ...(at % 23 === 7 ? { away: { until: "2026-03-19", ask: lead } } : {}),
        ...(at % 19 === 4 ? { days: [1, 2, 3] } : {}),
      });
      if (i > 1) links.push([`p${at}`, `p${at - 2}`, projects[at % projects.length]]);
      if (at % 3 === 0 && at > 20) links.push([`p${at}`, `p${(at * 7) % 20}`, projects[(at + 3) % projects.length]]);
      if (at % 6 === 1) links.push([`p${at}`, lead, projects[(at + 5) % projects.length]]);
    }
  }
  return more;
}

export const people: Colleague[] = [...written, ...fillTeams()].map((one, at) => ({
  hours: ["09:00", "17:00"],
  reach: "chat",
  phone: `${phones[one.place]}${String(100 + at).padStart(3, "0")}`,
  email: `${one.name.toLowerCase().replace(/ø/g, "o").replace(/å/g, "a").replace(/ /g, ".")}@presets.example`,
  worksWith: links.flatMap(([a, b, on]) => (a === one.id ? [{ id: b, on }] : b === one.id ? [{ id: a, on }] : [])).slice(0, 5),
  ...one,
}));
