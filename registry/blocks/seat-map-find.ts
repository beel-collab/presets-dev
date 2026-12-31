export type Tone = "blue" | "green" | "orange" | "pink" | "purple" | "teal" | "yellow";

export interface SeatArea {
  id: string;
  name: string;
  /** For one seat, in the smallest unit, such as cents. */
  price: number;
  tone: Tone;
}

export interface SeatRow {
  /** Such as "F", or "12" in a train. */
  name: string;
  /** The id of the area it belongs to. */
  area: string;
  /** One letter for each place, from left to right: o is free, x is taken, w is a free wheelchair place, _ is an aisle or a gap. */
  seats: string;
}

export interface SeatEvent {
  title: string;
  /** The day and the time at the place itself, such as "2027-01-15T19:30". */
  start: string;
  place: string;
  /** What everybody looks at, such as "Stage". It is written at the front. */
  front: string;
  areas: SeatArea[];
  /** From the front to the back. */
  rows: SeatRow[];
  /** How much the rows bend around the stage. 0 is straight. */
  curve?: number;
  /** The names of the seats in a row, such as A to D in a train. Without them, seats have numbers. */
  letters?: string[];
}

export interface Seat {
  /** The row and the number, such as "F-8". */
  id: string;
  row: string;
  number: string;
  area: string;
  isTaken: boolean;
  isWheelchair: boolean;
  isByAisle: boolean;
  /** Which row it is, from the front. */
  rowIndex: number;
  /** Which place it has in the text of its row. Two seats next to each other differ by one. */
  place: number;
  /** The middle of the seat. One is as wide as a seat, and x is 0 in the middle of the room. */
  x: number;
  y: number;
  /** In degrees, so seats in a curved row look at the stage. */
  turn: number;
}

const rowStep = 1.14;
const areaGap = 0.9;
const round = (value: number) => Math.round(value * 100) / 100;

/** Turns rows of letters into seats with a place in the room. */
export function placeSeats(rows: SeatRow[], curve: number, letters?: string[], alsoTaken?: ReadonlySet<string>): Seat[] {
  let y = 0;
  return rows.flatMap(({ name, area, seats }, rowIndex) => {
    if (rowIndex > 0) y += rowStep + (rows[rowIndex - 1].area === area ? 0 : areaGap);
    let count = 0;
    return [...seats].flatMap((sign, place) => {
      if (sign === "_") return [];
      const number = letters?.[count] ?? String(count + 1);
      count++;
      const x = place - (seats.length - 1) / 2;
      const id = `${name}-${number}`;
      return {
        id,
        row: name,
        number,
        area,
        isTaken: sign === "x" || (alsoTaken?.has(id) ?? false),
        isWheelchair: sign === "w",
        isByAisle: seats[place - 1] === "_" || seats[place + 1] === "_",
        rowIndex,
        place,
        x,
        // Rounded, so the server and the browser write the same.
        y: round(y - curve * x * x),
        turn: round((-Math.atan(2 * curve * x) * 180) / Math.PI),
      };
    });
  });
}

/** Free seats next to each other, without an aisle between. The finder leaves wheelchair places to people who need one. */
function runsOf(seats: Seat[], withWheelchair = false) {
  const runs: Seat[][] = [];
  for (const seat of seats) {
    if (seat.isTaken || (seat.isWheelchair && !withWheelchair)) continue;
    const run = runs.at(-1);
    const last = run?.at(-1);
    if (run && last?.rowIndex === seat.rowIndex && last.place === seat.place - 1) run.push(seat);
    else runs.push([seat]);
  }
  return runs;
}

interface Option {
  seats: Seat[];
  /** How many seats would stay alone beside it. Nobody buys those. */
  lonely: number;
}

function optionsIn(run: Seat[], count: number): Option[] {
  return Array.from({ length: Math.max(run.length - count + 1, 0) }, (_, start) => ({
    seats: run.slice(start, start + count),
    lonely: Number(start === 1) + Number(run.length - start - count === 1),
  }));
}

export function middleOf(seats: Seat[]) {
  return { x: seats.reduce((sum, { x }) => sum + x, 0) / seats.length, y: seats.reduce((sum, { y }) => sum + y, 0) / seats.length };
}

/**
 * The best places for a group, best first. They do not overlap.
 * When no row has room for everyone, the group sits in two rows, right behind each other.
 */
export function findTogether(seats: Seat[], count: number, { area, near }: { area?: string; near?: { x: number; y: number } } = {}): Seat[][] {
  const inArea = seats.filter((seat) => !area || seat.area === area);
  if (inArea.length === 0 || count < 1) return [];
  const [top, bottom] = [inArea[0].y, inArea[inArea.length - 1].y];
  // The best place is in the middle, a little closer to the stage than to the wall.
  const goal = near ?? { x: 0, y: top + (bottom - top) * 0.42 };
  const cost = ({ seats, lonely }: Option) => {
    const { x, y } = middleOf(seats);
    return Math.hypot(x - goal.x, (y - goal.y) * 0.9) + lonely * 1.5;
  };

  const runs = runsOf(inArea);
  let options = runs.flatMap((run) => optionsIn(run, count));
  if (options.length === 0) {
    for (let front = 1; front < count; front++) {
      // Two and two is nicer than three and one.
      const uneven = Math.abs(front - (count - front)) * 0.5;
      const behind = runs.flatMap((run) => optionsIn(run, count - front));
      for (const one of runs.flatMap((run) => optionsIn(run, front))) {
        for (const two of behind) {
          const isBehind = two.seats[0].rowIndex === one.seats[0].rowIndex + 1;
          if (isBehind && Math.abs(middleOf(one.seats).x - middleOf(two.seats).x) <= 1) options.push({ seats: [...one.seats, ...two.seats], lonely: one.lonely + two.lonely + uneven });
        }
      }
    }
  }
  options = options.map((option) => ({ option, cost: cost(option) })).sort((a, b) => a.cost - b.cost).map(({ option }) => option);

  const used = new Set<Seat>();
  const found: Seat[][] = [];
  for (const { seats } of options) {
    if (seats.some((seat) => used.has(seat))) continue;
    seats.forEach((seat) => used.add(seat));
    found.push(seats);
  }
  return found;
}

/** The seats people get when they press this one: it, and free ones beside it for the others. There can be fewer than they need. */
export function groupAt(seats: Seat[], pressed: Seat, count: number): Seat[] {
  if (pressed.isTaken) return [];
  if (pressed.isWheelchair || count <= 1) return [pressed];
  const run = runsOf(seats).find((run) => run.includes(pressed)) ?? [pressed];
  const cost = ({ seats, lonely }: Option) => Math.abs(middleOf(seats).x - pressed.x) + lonely * 1.1;
  return optionsIn(run, Math.min(count, run.length))
    .filter(({ seats }) => seats.includes(pressed))
    .sort((a, b) => cost(a) - cost(b))[0].seats;
}

/** Such as "Row F, seats 8 and 9". */
export function seatsInWords(seats: Seat[], locale: string) {
  const list = new Intl.ListFormat(locale);
  return [...new Set(seats.map(({ row }) => row))].map((row) => {
    const inRow = seats.filter((seat) => seat.row === row);
    return `Row ${row}, ${inRow.length === 1 ? "seat" : "seats"} ${list.format(inRow.map(({ number }) => number))}`;
  }).join(". ");
}
