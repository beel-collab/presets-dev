// Makes a QR code for up to 213 bytes, which is enough for any authenticator link. Error correction level M, versions 1 to 10.

// For each version: all bytes, error correction bytes in one block, blocks, and the centers of the small squares.
const versions: [bytes: number, repair: number, blocks: number, squares: number[]][] = [
  [26, 10, 1, []],
  [44, 16, 1, [6, 18]],
  [70, 26, 1, [6, 22]],
  [100, 18, 2, [6, 26]],
  [134, 24, 2, [6, 30]],
  [172, 16, 4, [6, 34]],
  [196, 18, 4, [6, 22, 38]],
  [242, 22, 4, [6, 24, 42]],
  [292, 22, 5, [6, 26, 46]],
  [346, 26, 5, [6, 28, 50]],
];

const masks = [
  (x: number, y: number) => (x + y) % 2 === 0,
  (_: number, y: number) => y % 2 === 0,
  (x: number) => x % 3 === 0,
  (x: number, y: number) => (x + y) % 3 === 0,
  (x: number, y: number) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x: number, y: number) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x: number, y: number) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x: number, y: number) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** Multiplies in the number system of QR codes, where every number is one byte. */
function multiply(a: number, b: number) {
  let result = 0;
  for (let bit = 7; bit >= 0; bit--) {
    result = (result << 1) ^ ((result >> 7) * 0x11d);
    if ((b >> bit) & 1) result ^= a;
  }
  return result;
}

/** The bytes that let a phone read the code when a part of it is dirty. */
function repairBytes(data: number[], count: number) {
  const divisor = [...Array(count - 1).fill(0), 1];
  for (let step = 0, root = 1; step < count; step++, root = multiply(root, 2)) {
    for (let at = 0; at < count; at++) divisor[at] = multiply(divisor[at], root) ^ (divisor[at + 1] ?? 0);
  }
  const rest: number[] = Array(count).fill(0);
  for (const byte of data) {
    const factor = byte ^ rest.shift()!;
    rest.push(0);
    divisor.forEach((value, at) => (rest[at] ^= multiply(value, factor)));
  }
  return rest;
}

/** Adds the check bits that the format and version numbers need. */
function withCheck(value: number, divisor: number, bits: number) {
  let rest = value << bits;
  while (rest.toString(2).length > bits) rest ^= divisor << (rest.toString(2).length - bits - 1);
  return (value << bits) | rest;
}

function makeBytes(text: string) {
  const input = [...new TextEncoder().encode(text)];
  const version = versions.findIndex(([bytes, repair, blocks], index) => input.length + (index === 9 ? 3 : 2) <= bytes - repair * blocks) + 1;
  if (version === 0) throw new Error("This text is too long for the QR code.");
  const [bytes, repair, blocks] = versions[version - 1];
  const size = bytes - repair * blocks;

  // Four bits say that bytes follow, then how many, then the bytes, then zeros.
  const bits = `0100${input.length.toString(2).padStart(version === 10 ? 16 : 8, "0")}${input.map((byte) => byte.toString(2).padStart(8, "0")).join("")}0000`;
  const data = bits.match(/.{1,8}/g)!.slice(0, size).map((byte) => parseInt(byte.padEnd(8, "0"), 2));
  for (let filler = 0xec; data.length < size; filler ^= 0xec ^ 0x11) data.push(filler);

  // Split in blocks. The last ones are a byte longer when it does not divide evenly.
  const short = blocks - (size % blocks);
  const parts = Array.from({ length: blocks }, (_, index) => {
    const start = index * Math.floor(size / blocks) + Math.max(index - short, 0);
    return data.slice(start, start + Math.floor(size / blocks) + (index >= short ? 1 : 0));
  });
  const repairs = parts.map((part) => repairBytes(part, repair));
  const weave = (lists: number[][]) => Array.from({ length: Math.max(...lists.map(({ length }) => length)) }, (_, at) => lists.flatMap((list) => list[at] ?? [])).flat();
  return { version, bytes: [...weave(parts), ...weave(repairs)] };
}

/** How hard a pattern is to read. Lower is better. */
function penalty(grid: boolean[][]) {
  const size = grid.length;
  let score = 0;
  for (const lines of [grid, grid.map((_, x) => grid.map((row) => row[x]))]) {
    for (const line of lines) {
      const text = line.map(Number).join("");
      for (const run of text.match(/0{5,}|1{5,}/g) ?? []) score += run.length - 2;
      for (let at = 0; at + 11 <= size; at++) if (["10111010000", "00001011101"].includes(text.slice(at, at + 11))) score += 40;
    }
  }
  for (let y = 1; y < size; y++) for (let x = 1; x < size; x++) if (grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) score += 3;
  const dark = grid.flat().filter(Boolean).length / size ** 2;
  return score + Math.floor(Math.abs(dark - 0.5) * 20) * 10;
}

/** Rows of squares. True is a dark one. Leave four squares of light space around it. */
export function makeQrCode(text: string): boolean[][] {
  const { version, bytes } = makeBytes(text);
  const size = version * 4 + 17;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const fixed: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    grid[y][x] = dark;
    fixed[y][x] = true;
  };

  for (let at = 0; at < size; at++) {
    set(6, at, at % 2 === 0);
    set(at, 6, at % 2 === 0);
  }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) set(cx + dx, cy + dy, ![2, 4].includes(Math.max(Math.abs(dx), Math.abs(dy))));
  }
  const squares = versions[version - 1][3];
  for (const cy of squares) {
    for (const cx of squares) {
      const isCorner = (cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6);
      if (!isCorner) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }
  }
  if (version >= 7) {
    const bits = withCheck(version, 0x1f25, 12);
    for (let at = 0; at < 18; at++) {
      const dark = ((bits >> at) & 1) === 1;
      set(size - 11 + (at % 3), Math.floor(at / 3), dark);
      set(Math.floor(at / 3), size - 11 + (at % 3), dark);
    }
  }
  function setFormat(mask: number) {
    // Level M is 00, so the mask number is all there is.
    const bits = withCheck(mask, 0x537, 10) ^ 0x5412;
    for (let at = 0; at < 15; at++) {
      const dark = ((bits >> at) & 1) === 1;
      set(8, at < 6 ? at : at < 8 ? at + 1 : size - 15 + at, dark);
      set(at < 8 ? size - 1 - at : at < 9 ? 7 : 14 - at, 8, dark);
    }
    set(8, size - 8, true);
  }
  setFormat(0);

  // The data goes up and down in columns of two, from right to left.
  let bit = 0;
  for (let right = size - 1; right > 0; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < size; step++) {
      const y = Math.floor((size - 1 - right) / 2) % 2 === 0 ? size - 1 - step : step;
      for (const x of [right, right - 1]) {
        if (fixed[y][x]) continue;
        grid[y][x] = ((bytes[bit >> 3] >> (7 - (bit & 7))) & 1) === 1;
        bit++;
      }
    }
  }

  const plain = grid.map((row) => [...row]);
  const tries = masks.map((mask, index) => {
    setFormat(index);
    return grid.map((row, y) => row.map((dark, x) => (fixed[y][x] ? dark : plain[y][x] !== mask(x, y))));
  });
  const scores = tries.map(penalty);
  return tries[scores.indexOf(Math.min(...scores))];
}
