export interface LaneCommit {
  id: string;
  /** The ids of the changes before this one. A merge has two, and the first is the branch it went into. */
  parents: string[];
}

export interface Place {
  lane: number;
  /** One number for each line of work, which gives the color. */
  line: number;
}

export interface Way {
  from: number;
  /** The row of the older change, or the number of rows when it is not in the list. */
  to: number;
  start: number;
  /** The lane it runs down in. */
  lane: number;
  end: number;
  line: number;
}

/** Gives every change a lane. The changes come newest first. `trunk` is the id whose line always has the first lane. */
export function getLanes(commits: LaneCommit[], trunk?: string) {
  const rows = new Map(commits.map(({ id }, index) => [id, index]));
  /** For each lane, the change that has to come next in it. */
  const lanes: ({ next: string; line: number } | undefined)[] = [];
  let lines = 0;
  if (trunk !== undefined && rows.has(trunk)) lanes[0] = { next: trunk, line: lines++ };
  const open = (next: string) => {
    let lane = lanes.findIndex((one) => !one);
    if (lane < 0) lane = lanes.length;
    lanes[lane] = { next, line: lines++ };
    return lane;
  };

  const ways: Way[] = [];
  const places = commits.map(({ id, parents }, row): Place => {
    let lane = lanes.findIndex((one) => one?.next === id);
    if (lane < 0) lane = open(id);
    const { line } = lanes[lane]!;
    // Every line that waited for this change ends here.
    lanes.forEach((one, index) => one?.next === id && (lanes[index] = undefined));
    parents.forEach((parent, index) => {
      if (index === 0) lanes[lane] = { next: parent, line };
      const waiting = lanes.findIndex((one) => one?.next === parent);
      const own = index === 0 ? lane : waiting >= 0 ? waiting : open(parent);
      ways.push({ from: row, to: rows.get(parent) ?? commits.length, start: lane, lane: own, end: own, line: lanes[own]!.line });
    });
    return { lane, line };
  });
  for (const way of ways) if (way.to < commits.length) way.end = places[way.to].lane;
  return { places, ways, count: Math.max(1, ...places.map(({ lane }) => lane + 1), ...ways.map(({ lane }) => lane + 1)) };
}
