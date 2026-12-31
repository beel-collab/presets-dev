export interface CsvRow {
  /** The number that people see beside the row in a spreadsheet. The first one is 1. */
  number: number;
  cells: string[];
}

/** Turns the bytes of a file into text. Excel often writes files that are not UTF-8. */
export function decodeText(bytes: Uint8Array) {
  // An .xlsx file is a zip, whatever its name says.
  if (bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 3) throw new Error("This is an Excel file. Open it and save it as CSV first.");
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(bytes);
  try {
    // This also takes away the byte order mark.
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

/** Splits text into rows and cells. Quoted cells can hold separators, line breaks and doubled quotes. */
export function splitRows(text: string, separator: string, limit = Infinity) {
  const rows: CsvRow[] = [];
  let cells: string[] = [];
  let cell = "";
  let number = 1;
  let isQuoted = false;
  let at = 0;

  const endCell = () => {
    cells.push(cell);
    cell = "";
  };
  const endRow = () => {
    endCell();
    if (cells.some((one) => one.trim())) rows.push({ number, cells });
    cells = [];
    number++;
  };

  while (at < text.length && rows.length < limit) {
    if (isQuoted) {
      const end = text.indexOf('"', at);
      if (end < 0) throw new Error(`Row ${number} has a quote that is never closed. Fix it in the file and try again.`);
      cell += text.slice(at, end);
      const isDoubled = text[end + 1] === '"';
      if (isDoubled) cell += '"';
      isQuoted = isDoubled;
      at = end + (isDoubled ? 2 : 1);
      continue;
    }
    const sign = text[at];
    if (sign === '"' && !cell.trim()) {
      isQuoted = true;
      cell = "";
    } else if (sign === separator) endCell();
    else if (sign === "\n" || sign === "\r") {
      endRow();
      if (sign === "\r" && text[at + 1] === "\n") at++;
    } else cell += sign;
    at++;
  }
  if (cell || cells.length) endRow();
  return rows;
}

const separators = [",", ";", "\t", "|"];

/** The separator that gives the most rows the same number of cells. */
export function findSeparator(text: string) {
  let best = { separator: ",", score: 0 };
  for (const separator of separators) {
    let rows: CsvRow[] = [];
    try {
      rows = splitRows(text, separator, 50);
    } catch {
      continue;
    }
    const width = rows[0]?.cells.length ?? 0;
    const score = width < 2 ? 0 : rows.filter(({ cells }) => cells.length === width).length / rows.length + width / 1000;
    if (score > best.score) best = { separator, score };
  }
  return best.separator;
}

/** Reads the text of a CSV file, or cells that were copied from a spreadsheet. */
export function readCsv(source: string): CsvRow[] {
  let text = source.replace(/^\uFEFF/, "");
  // Excel can name its separator in the first line.
  const named = text.match(/^"?sep=(.)"?\r?\n/i);
  if (named) text = text.slice(named[0].length);
  return splitRows(text, named?.[1] ?? findSeparator(text));
}

/** Writes a CSV file. The mark at the start tells Excel that it is UTF-8. */
export function writeCsv(rows: string[][]) {
  const write = (cell: string) => (/[",;\r\n\t]|^\s|\s$/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);
  return `\uFEFF${rows.map((row) => row.map(write).join(",")).join("\r\n")}\r\n`;
}
