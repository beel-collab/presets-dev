export interface Journey {
  /** The screens in the order people saw them. */
  screens: string[];
  /** How many people went exactly this way. */
  people: number;
}

export interface JourneyStop {
  key: string;
  step: number;
  /** Without a name, it is all smaller screens of this step together. */
  screen?: string;
  people: number;
  /** How many did nothing after this. */
  left: number;
  isGoal: boolean;
}

export interface JourneyLink {
  key: string;
  from: string;
  to: string;
  people: number;
}

export interface JourneyFlow {
  total: number;
  /** For each step, its screens from most to fewest people. */
  steps: JourneyStop[][];
  links: JourneyLink[];
  /** The way of each journey through the stops that are shown. isOver is false when it goes on after the last step. */
  ways: { stops: string[]; people: number; isOver: boolean; reachesGoal: boolean }[];
}

export const stopKey = (step: number, screen?: string) => JSON.stringify([step, screen ?? null]);
const linkKey = (from: string, to: string) => `${from} ${to}`;

/** Counts who is where at each step. Reaching the goal ends a journey, and does not count as leaving. */
export function countJourneys(journeys: Journey[], { depth, most, goal }: { depth: number; most: number; goal?: string }): JourneyFlow {
  const known = journeys
    .filter(({ screens, people }) => screens.length > 0 && people > 0)
    .map(({ screens, people }) => {
      const end = goal === undefined ? -1 : screens.indexOf(goal);
      return { people, screens: end < 0 ? screens : screens.slice(0, end + 1), reachesGoal: end >= 0 };
    });

  const steps = Array.from({ length: Math.min(depth, Math.max(0, ...known.map(({ screens }) => screens.length))) }, (_, step) => {
    const sums = new Map<string, number>();
    for (const { screens, people } of known) if (screens[step] !== undefined) sums.set(screens[step], (sums.get(screens[step]) ?? 0) + people);
    const sorted = [...sums].sort((a, b) => b[1] - a[1]);
    // One small screen alone keeps its name, because "Other" would hide more than it saves.
    const kept = new Set(sorted.length <= most + 1 ? sums.keys() : [...sorted.slice(0, most).map(([screen]) => screen), ...(goal !== undefined && sums.has(goal) ? [goal] : [])]);
    return { kept, order: [...sorted.map(([screen]) => screen).filter((screen) => kept.has(screen)), undefined] };
  });

  const ways = known.map(({ screens, people, reachesGoal }) => ({
    people,
    reachesGoal,
    isOver: screens.length <= steps.length,
    stops: screens.slice(0, steps.length).map((screen, step) => stopKey(step, steps[step].kept.has(screen) ? screen : undefined)),
  }));
  const stops = steps.map(({ order }, step) =>
    order.flatMap((screen): JourneyStop[] => {
      const key = stopKey(step, screen);
      const here = ways.filter((way) => way.stops[step] === key);
      const people = here.reduce((sum, way) => sum + way.people, 0);
      const isGoal = screen !== undefined && screen === goal;
      const left = isGoal ? 0 : here.reduce((sum, way) => sum + (way.isOver && way.stops.length === step + 1 && !way.reachesGoal ? way.people : 0), 0);
      return people ? [{ key, step, screen, people, left, isGoal }] : [];
    }),
  );
  const links = new Map<string, JourneyLink>();
  for (const way of ways)
    way.stops.slice(1).forEach((to, index) => {
      const from = way.stops[index];
      const key = linkKey(from, to);
      links.set(key, { key, from, to, people: (links.get(key)?.people ?? 0) + way.people });
    });
  return { total: known.reduce((sum, { people }) => sum + people, 0), steps: stops, links: [...links.values()], ways };
}

/** How many of the people who were at this stop are at every other one, and on every link. */
export function traceStop({ ways }: JourneyFlow, stop: string) {
  const sums = new Map<string, number>();
  let goal = 0;
  const add = (key: string, people: number) => sums.set(key, (sums.get(key) ?? 0) + people);
  for (const way of ways) {
    if (!way.stops.includes(stop)) continue;
    if (way.reachesGoal) goal += way.people;
    way.stops.forEach((key, index) => {
      add(key, way.people);
      if (index) add(linkKey(way.stops[index - 1], key), way.people);
    });
    if (way.isOver && !way.reachesGoal) add(`left ${way.stops[way.stops.length - 1]}`, way.people);
  }
  return { sums, goal };
}

/** The ways that most people went, from start to end. */
export function commonWays(journeys: Journey[], count: number) {
  const sums = new Map<string, Journey>();
  for (const { screens, people } of journeys) {
    const key = JSON.stringify(screens);
    if (screens.length > 0 && people > 0) sums.set(key, { screens, people: (sums.get(key)?.people ?? 0) + people });
  }
  return [...sums.values()].sort((a, b) => b.people - a.people).slice(0, count);
}
