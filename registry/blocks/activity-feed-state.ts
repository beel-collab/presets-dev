import { type ReactNode, useMemo, useState } from "react";

export interface ActivityPerson {
  id: string;
  name: string;
  src?: string;
  /** For an agent or an app: its logo, instead of a picture. */
  icon?: ReactNode;
}

export interface ActivityThing {
  id: string;
  name: string;
  /** Its page. People get there after they press its name. */
  href?: string;
}

/** Reads as one sentence: person, action, thing, rest. "Sam Ortiz" "moved" "Order 2041" "to Friday". */
export interface ActivityEvent {
  id: string;
  /** When it happened: an ISO string, a Date or milliseconds. */
  at: string | Date | number;
  /** One of the kinds that people can filter by. */
  kind: string;
  /** Leave it out for things that no person did. The sentence then starts with the thing. */
  person?: ActivityPerson;
  action?: string;
  thing?: ActivityThing;
  rest?: string;
  /** What a person wrote. Events with a text are never folded. */
  text?: string;
  /** What several of these things are called, such as "orders". Then "packed Order 1", "packed Order 2" can fold into "packed 14 orders". */
  many?: string;
}

export interface ActivityQuery {
  /** Empty means every kind. */
  kinds: string[];
  person?: ActivityPerson;
  thing?: ActivityThing;
}

export interface ActivityPage {
  /** Newest first. */
  events: ActivityEvent[];
  /** There is more after these. */
  hasOlder: boolean;
}

/** Gets the events that match and are older than `before`. */
export type LoadActivity = (query: ActivityQuery & { before?: ActivityEvent }) => Promise<ActivityPage>;

interface View extends ActivityPage {
  status: "ready" | "loading" | "failed";
}

const everything: ActivityQuery = { kinds: [] };
const keyOf = ({ kinds, person, thing }: ActivityQuery) => JSON.stringify([[...kinds].sort(), person?.id, thing?.id]);
const allKey = keyOf(everything);
/** With fewer matches than this, a filter asks the server for more by itself. */
const enough = 10;

export const timeOf = ({ at }: ActivityEvent) => new Date(at).getTime();

export function matches({ kinds, person, thing }: ActivityQuery, event: ActivityEvent) {
  return (!kinds.length || kinds.includes(event.kind)) && (!person || person.id === event.person?.id) && (!thing || thing.id === event.thing?.id);
}

function join(...lists: ActivityEvent[][]) {
  const byId = new Map<string, ActivityEvent>();
  for (const event of lists.flat()) if (!byId.has(event.id)) byId.set(event.id, event);
  return [...byId.values()].sort((a, b) => timeOf(b) - timeOf(a));
}

export function useActivity(newest: ActivityEvent[], hasOlder: boolean, load: LoadActivity) {
  const [query, setQueryOnly] = useState(everything);
  /** One list for each filter that was used, so going back to it takes no time. */
  const [views, setViews] = useState<Record<string, View>>(() => ({ [allKey]: { events: newest, hasOlder, status: "ready" } }));
  const [first] = useState(() => new Set(newest.map(({ id }) => id)));

  const key = keyOf(query);
  const view = views[key];
  const events = useMemo(() => join(newest.filter((event) => matches(query, event)), view.events), [newest, query, view.events]);
  const people = useMemo(() => {
    const known = new Map<string, ActivityPerson>();
    for (const { person } of [...newest, ...Object.values(views).flatMap((one) => one.events)]) if (person) known.set(person.id, person);
    return [...known.values()];
  }, [newest, views]);

  /** Resolves to the events that came. */
  async function loadOlder(from: ActivityQuery, shown: ActivityEvent[]) {
    const id = keyOf(from);
    const put = (change: (old: View) => View) => setViews((all) => ({ ...all, [id]: change(all[id]) }));
    put((old) => ({ ...old, status: "loading" }));
    try {
      const page = await load({ ...from, before: shown.at(-1) });
      put((old) => ({ events: join(old.events, page.events), hasOlder: page.hasOlder, status: "ready" }));
      return page.events;
    } catch {
      put((old) => ({ ...old, status: "failed" }));
      return [];
    }
  }

  function setQuery(next: ActivityQuery) {
    setQueryOnly(next);
    if (views[keyOf(next)]) return;
    // What is already here shows at once. The server only adds what is older.
    const all = views[allKey];
    const known = join(newest, all.events).filter((event) => matches(next, event));
    setViews((old) => ({ ...old, [keyOf(next)]: { events: known, hasOlder: all.hasOlder, status: "ready" } }));
    if (known.length < enough && all.hasOlder) void loadOlder(next, known);
  }

  return {
    query,
    setQuery,
    isFiltered: key !== allKey,
    showEverything: () => setQuery(everything),
    events,
    people,
    status: view.status,
    hasOlder: view.hasOlder,
    loadOlder: () => loadOlder(query, events),
    /** Came in while the page was open. */
    isNew: (id: string) => !first.has(id) && newest.some((event) => event.id === id),
  };
}
