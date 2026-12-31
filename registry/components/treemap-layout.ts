export interface Area {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Fills a box with rectangles whose areas match the values, and keeps them close to squares.
 * Pass the values from large to small. The results are in percent of the box.
 */
export function layoutTreemap(values: number[], width: number, height: number): Area[] {
  const total = values.reduce((sum, value) => sum + value, 0);
  const areas = values.map((value) => (value / total) * width * height);
  const result: Area[] = [];
  let [x, y, wide, high] = [0, 0, width, height];

  /** The least square shape in a row of areas along a side. 1 is a square. */
  const worst = (row: number[], side: number) => {
    const sum = row.reduce((all, area) => all + area, 0);
    return Math.max(...row.map((area) => Math.max((side * side * area) / (sum * sum), (sum * sum) / (side * side * area))));
  };

  let row: number[] = [];
  const close = () => {
    const sum = row.reduce((all, area) => all + area, 0);
    const across = wide >= high;
    const depth = sum / (across ? high : wide);
    let along = 0;
    for (const area of row) {
      const length = area / depth;
      result.push(across ? { x, y: y + along, width: depth, height: length } : { x: x + along, y, width: length, height: depth });
      along += length;
    }
    if (across) [x, wide] = [x + depth, wide - depth];
    else [y, high] = [y + depth, high - depth];
    row = [];
  };

  for (const area of areas) {
    const side = Math.min(wide, high);
    if (row.length && worst([...row, area], side) > worst(row, side)) close();
    row.push(area);
  }
  if (row.length) close();

  return result.map((area) => ({ x: (area.x / width) * 100, y: (area.y / height) * 100, width: (area.width / width) * 100, height: (area.height / height) * 100 }));
}
