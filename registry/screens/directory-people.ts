export interface Place {
  id: string;
  name: string;
  country: string;
  /** The name of the time zone, such as “Europe/Oslo”. */
  zone: string;
}

export type Reach = "chat" | "email" | "phone";

export interface Colleague {
  id: string;
  name: string;
  title: string;
  team: string;
  /** The id of a place. */
  place: string;
  /** The id of their manager. */
  boss?: string;
  /** When they start and stop, in the time of their place, such as ["09:00", "17:00"]. */
  hours: [string, string];
  /** The days they work. 0 is Sunday. Monday to Friday when it is left out. */
  days?: number[];
  email: string;
  phone?: string;
  /** How they like to be reached. */
  reach: Reach;
  /** What people come to them for, in their own words. */
  about?: string;
  knows: string[];
  /** Whom they work with most, and on what. */
  worksWith: { id: string; on: string }[];
  /** They are back on this day. `ask` is the id of who helps until then. */
  away?: { until: string; ask?: string };
}

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

export type Connection =
  | { kind: "you" | "manager" | "report" }
  | { kind: "together"; on: string }
  | { kind: "through"; people: Colleague[] };

/** How two people know each other: directly, or through one or two others. */
export function findConnection(people: Map<string, Colleague>, me: string, id: string): Connection | undefined {
  const from = people.get(me);
  const to = people.get(id);
  if (!from || !to) return undefined;
  if (me === id) return { kind: "you" };
  if (from.boss === id) return { kind: "manager" };
  if (to.boss === me) return { kind: "report" };
  const shared = from.worksWith.find((one) => one.id === id) ?? to.worksWith.find((one) => one.id === me);
  if (shared) return { kind: "together", on: shared.on };

  const team = new Map<string, string[]>();
  for (const { id: one, boss } of people.values()) if (boss) team.set(boss, [...(team.get(boss) ?? []), one]);

  // Goes outward one step at a time, so the first way found is the shortest.
  const cameFrom = new Map([[me, me]]);
  let edge = [from];
  for (let step = 0; step < 3; step++) {
    const next: Colleague[] = [];
    for (const person of edge) {
      for (const other of [...person.worksWith.map((one) => one.id), person.boss, ...(team.get(person.id) ?? [])]) {
        const found = other === undefined || cameFrom.has(other) ? undefined : people.get(other);
        if (!found) continue;
        cameFrom.set(found.id, person.id);
        next.push(found);
      }
    }
    if (cameFrom.has(id)) {
      const between: Colleague[] = [];
      for (let at = cameFrom.get(id); at && at !== me; at = cameFrom.get(at)) between.unshift(people.get(at) ?? to);
      return { kind: "through", people: between };
    }
    // Somebody who is away cannot help today, so the others are asked first.
    edge = next.sort((a, b) => Number(Boolean(a.away)) - Number(Boolean(b.away)));
  }
  return undefined;
}
