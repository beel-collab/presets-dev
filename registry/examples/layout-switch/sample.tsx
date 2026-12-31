import type { Poster } from "@/components/presets/layout-switch";
import { photos } from "./photos";

// Sample content: the posters of a software company, for its events and its offices.
const orders: Poster[] = [
  { id: "build", title: "Build 2026", customer: "Events", note: "For the entrance. Thick paper, no shine.", size: "A2", copies: 120, due: "2026-04-02", stage: "printing" },
  { id: "oslo", title: "Meetup Oslo", customer: "Nordlys Studio", note: "The same picture for all three cities.", size: "A1", copies: 40, due: "2026-04-03", stage: "ready" },
  { id: "hackathon", title: "Hackathon", customer: "Lumen Labs", note: "Leave room for a sticker with the date.", size: "A3", copies: 80, due: "2026-04-07", stage: "checking" },
  { id: "release", title: "Release 5.0", customer: "Design", note: "Black first, then the green on top.", size: "A2", copies: 150, due: "2026-04-09", stage: "printing" },
  { id: "jobs", title: "We are hiring", customer: "People", note: "With a code that opens the job list.", size: "A3", copies: 200, due: "2026-04-10", stage: "checking" },
  { id: "on-call", title: "On-call week", customer: "Platform", note: "With the phone numbers on the back.", size: "A2", copies: 90, due: "2026-04-14", stage: "drawing" },
  { id: "berlin", title: "Meetup Berlin", customer: "Adams Software", note: "Same orange as the one for Oslo.", size: "A1", copies: 60, due: "2026-04-16", stage: "ready" },
  { id: "demo-day", title: "Open demo day", customer: "Product", note: "One line for every team that shows something.", size: "A2", copies: 75, due: "2026-04-17", stage: "drawing" },
  { id: "security", title: "Security week", customer: "Security", note: "Matte paper, so the lamps do not shine back.", size: "A1", copies: 50, due: "2026-04-21", stage: "printing" },
  { id: "agents", title: "Agents at work", customer: "Sales", note: "A busy picture, so the words are large.", size: "A3", copies: 110, due: "2026-04-23", stage: "checking" },
  { id: "docs-day", title: "Docs day", customer: "Docs", note: "Hangs in the hall, so few words.", size: "A2", copies: 180, due: "2026-04-28", stage: "drawing" },
  { id: "lisbon", title: "Meetup Lisbon", customer: "Fjord Bank", note: "The last one of the three cities.", size: "A3", copies: 130, due: "2026-05-05", stage: "drawing" },
  { id: "security-desk", title: "Desk security", customer: "Security", note: "The small one, for every desk.", size: "A3", copies: 220, due: "2026-05-08", stage: "checking" },
  { id: "party", title: "Release party", customer: "Events", note: "Very dark at the edges. Print a test first.", size: "A1", copies: 35, due: "2026-05-12", stage: "drawing" },
];

export const posters: Poster[] = orders.map((poster) => ({ ...poster, picture: <img src={photos[poster.id]} alt="" loading="lazy" draggable={false} /> }));
