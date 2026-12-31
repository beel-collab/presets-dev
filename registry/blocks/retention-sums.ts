export interface StartMonth {
  /** The month they started in, such as "2026-04". */
  month: string;
  /** How many started, then how many of them were still there one month later, two months later and so on. */
  people: number[];
  /** What was special about this month, such as an offer. */
  note?: string;
}

/** The part of a group that is still there. It is null when that month is still to come. */
export function shareAt({ people }: StartMonth, age: number) {
  return people[0] > 0 && age < people.length ? people[age] / people[0] : null;
}

/** All people of all months that are old enough, as one group. An average of the percentages would count a small month as much as a big one. */
export function averageAt(groups: StartMonth[], age: number) {
  const old = groups.filter((group) => shareAt(group, age) !== null);
  const started = old.reduce((sum, { people }) => sum + people[0], 0);
  return started ? old.reduce((sum, { people }) => sum + people[age], 0) / started : null;
}

/** The difference in points, between the two rounded percentages people see. */
export const pointsBetween = (one: number, other: number) => Math.round(one * 100) - Math.round(other * 100);

/** The month where the most people more or less stayed than in the others. It is the one worth a first look. */
export function furthest(groups: StartMonth[]) {
  const distance = (group: StartMonth) => {
    const age = group.people.length - 1;
    const own = shareAt(group, age) ?? 0;
    return Math.abs(own - (averageAt(groups.filter((other) => other !== group), age) ?? own)) * group.people[0];
  };
  return groups.reduce((best, group, index) => (distance(group) > distance(groups[best]) ? index : best), 0);
}
