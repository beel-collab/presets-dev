export interface ReplayMoment {
  /** The full name, such as "June 2026". */
  name: string;
  /** The name below the timeline, such as "Jun". */
  short: string;
}

export interface ReplaySeries {
  /** Has to be different from the others. */
  name: string;
  /** One number for each moment. Use null when it was not there yet, or not there any more. */
  values: (number | null)[];
}

/** The place of each series at each moment, 1 for the largest. Without a number there is no place. */
export function placesOf(series: ReplaySeries[], count: number) {
  const places = series.map(() => Array<number | null>(count).fill(null));
  for (let at = 0; at < count; at++) {
    const there = series.map((_, index) => index).filter((index) => typeof series[index].values[at] === "number");
    there.sort((a, b) => series[b].values[at]! - series[a].values[at]! || a - b);
    there.forEach((index, place) => (places[index][at] = place + 1));
  }
  return places;
}

interface Story {
  series: ReplaySeries[];
  places: (number | null)[][];
  moments: ReplayMoment[];
  /** The series people follow. */
  followed: number;
  at: number;
  unit: string;
  write: (value: number) => string;
  percent: (share: number) => string;
  list: (names: string[]) => string;
}

/** Says what happened to the followed series at a moment, in one or two sentences. */
export function tell({ series, places, moments, followed, at, unit, write, percent, list }: Story) {
  const { name, values } = series[followed];
  const value = values[at];
  const before = at > 0 ? values[at - 1] : null;
  const place = places[followed][at];
  const placeBefore = at > 0 ? places[followed][at - 1] : null;
  const amount = value == null ? "" : `${write(value)} ${unit}`;
  if (value == null || place === null) return values.slice(0, at).some((one) => one != null) ? `${name} is gone.` : `${name} is not there yet.`;
  if (before == null || placeBefore === null) return at === 0 ? `${name} starts ${numbered(place, series.length)}with ${amount}.` : `${name} is new, and starts ${numbered(place, series.length)}with ${amount}.`;

  const change = before ? (value - before) / before : 0;
  const moved = change === 0 ? `the same ${amount}` : `${amount}, ${percent(Math.abs(change))} ${change > 0 ? "more" : "less"} than in ${moments[at - 1].name}`;
  // Only those who changed sides. Somebody who is new or gone did not pass anybody.
  const others = series.map((_, index) => index).filter((index) => index !== followed && places[index][at] !== null && places[index][at - 1] !== null);
  const passed = others.filter((index) => places[index][at - 1]! < placeBefore && places[index][at]! > place);
  const passedBy = others.filter((index) => places[index][at - 1]! > placeBefore && places[index][at]! < place);
  const names = (indexes: number[]) => {
    const all = indexes.map((index) => series[index].name);
    return list(all.length > 3 ? [...all.slice(0, 2), `${all.length - 2} more`] : all);
  };
  const past = values.slice(0, at).filter((one) => one != null);

  let first = `${name} has ${moved}.`;
  if (series.length > 1) {
    if (passed.length && passedBy.length) first = `${name} passed ${names(passed)}, but ${names(passedBy)} went by, so it is number ${place}.`;
    else if (passed.length) first = `${name} passed ${names(passed)} and is now number ${place}.`;
    else if (passedBy.length) first = `${names(passedBy)} passed ${name}, which is now number ${place}.`;
    else first = place === placeBefore ? `${name} stays number ${place}, with ${moved}.` : `${name} is now number ${place}, with ${moved}.`;
  }
  if (past.length > 1 && value > Math.max(...past)) return `${first} Its best so far.`;
  if (past.length > 1 && value < Math.min(...past)) return `${first} Its lowest so far.`;
  return first;
}

const numbered = (place: number, count: number) => (count > 1 ? `as number ${place}, ` : "");

/** Where the followed series went up or down in the ranking, or came in. */
export function turnsOf(places: (number | null)[]) {
  return places.flatMap((place, at) => {
    const before = places[at - 1];
    if (at === 0 || place === null || place === before) return [];
    return [{ at, isUp: before == null || place < before }];
  });
}
