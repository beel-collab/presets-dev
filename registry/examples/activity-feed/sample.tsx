import { type App, AppLogo } from "@/registry/examples/logos/app-logo";
import { type ActivityEvent, type ActivityPerson, type ActivityThing, type LoadActivity, matches, timeOf } from "@/components/presets/activity-feed-state";

// Sample content: a software team, its apps and its AI agents.
const person = (name: string): ActivityPerson => ({ id: name.toLowerCase().replaceAll(" ", "-"), name });
const agent = (name: string, app: App): ActivityPerson => ({ ...person(name), icon: <AppLogo app={app} /> });
const thing = (name: string): ActivityThing => {
  const id = name.toLowerCase().replaceAll(" ", "-");
  return { id, name, href: `#${id}` };
};

const [lena, owen, paige, sam] = ["Lena Hoff", "Owen Adams", "Paige Nash", "Sam Ortiz"].map(person);
const claude = agent("Claude Code", "claude-code");
const cursor = agent("Cursor", "cursor");
const copilot = agent("GitHub Copilot", "github-copilot");
const billing = thing("Billing migration");
const production = thing("Production");
const preview = thing("Preview");

type Sample = Omit<ActivityEvent, "id" | "at">;
const pull = (number: number) => thing(`#${number}`);
const merged = (number: number): Sample => ({ kind: "code", person: sam, action: "merged", thing: pull(number), many: "pull requests" });
const deployed = (who: ActivityPerson, where: ActivityThing, version: string): Sample => ({ kind: "deploys", person: who, action: `deployed ${version} to`, thing: where });

/** How many minutes ago it happened, and what. */
const newest: [number, Sample][] = [
  [3, deployed(owen, production, "v4.12.0")],
  [9, { kind: "code", person: copilot, action: "reviewed", thing: pull(482), rest: "and found nothing to change" }],
  [14, { kind: "code", person: claude, action: "opened", thing: pull(482), text: "Fixes the redirect after signing in with Google. People now come back to the page they started from. 3 files changed, all 148 tests pass." }],
  [31, { kind: "errors", thing: thing("TypeError in checkout"), rest: "was seen for the first time, by 3 people" }],
  [41, merged(481)],
  [47, merged(479)],
  [55, merged(476)],
  [58, merged(474)],
  [83, { kind: "comments", person: paige, action: "commented on", thing: billing, text: "Credits for annual plans now carry over to the new invoices. I tested it with three accounts, and all totals match." }],
  [96, { kind: "deploys", thing: preview, rest: "is ready for feature/rate-limits" }],
  [60 * 25, { kind: "code", person: cursor, action: "opened", thing: pull(471), rest: "to add the missing index" }],
  [60 * 25 + 12, { kind: "comments", person: owen, action: "assigned", thing: thing("ENG-214"), rest: "to Cursor" }],
  [60 * 26, { kind: "errors", person: lena, action: "resolved", thing: thing("Timeout in search") }],
  [60 * 27, deployed(sam, preview, "v4.12.0-rc.2")],
];

/** Three more weeks, made from a few patterns. */
function olderDays() {
  const events: [number, Sample][] = [];
  for (let day = 2; day < 23; day++) {
    const at = (minutes: number) => 60 * 24 * day + minutes;
    events.push([at(10), deployed(day % 2 ? owen : sam, day % 3 ? preview : production, `v4.${11 - Math.floor(day / 4)}.${day % 4}`)]);
    for (let i = 0; i < 3 + (day % 4); i++) events.push([at(30 + i * 11), merged(470 - day * 7 - i)]);
    if (day % 3 === 0) events.push([at(140), { kind: "comments", person: paige, action: "commented on", thing: billing, text: "The old invoices are moved. Next I check the tax rates." }]);
    if (day % 5 === 0) events.push([at(170), { kind: "code", person: claude, action: "opened", thing: pull(462 - day * 7), rest: "to update the packages" }]);
  }
  return events;
}

const now = Date.now();
const all: ActivityEvent[] = [...newest, ...olderDays()].map(([minutes, event], index) => ({ ...event, id: `sample-${index}`, at: now - minutes * 60_000 }));

export const sampleEvents = all.slice(0, newest.length);

// Stands in for your server.
export const loadSample: LoadActivity = async ({ before, ...query }) => {
  await new Promise((resolve) => setTimeout(resolve, 600));
  const found = all.filter((event) => matches(query, event) && (!before || timeOf(event) < timeOf(before)));
  return { events: found.slice(0, 20), hasOlder: found.length > 20 };
};
