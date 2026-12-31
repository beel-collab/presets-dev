import type { CsvRow } from "@/components/presets/import-wizard-csv";

export interface ImportField {
  id: string;
  label: string;
  required?: boolean;
  /** Other names for the column, in small letters. */
  words: string[];
  /** The only values it can have. People then choose one instead of typing. */
  options?: string[];
  /** Two rows cannot have the same value. */
  unique?: boolean;
  /** Says what is wrong, or nothing. Empty values do not get here. */
  check?: (value: string) => string | undefined;
}

const plain = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

/** For each column of the file, the id of the field it goes to, or null. Goes by its name first, then by what is in it. */
export function matchColumns(fields: ImportField[], names: string[], rows: CsvRow[]) {
  const matches: (string | null)[] = names.map(() => null);
  const isFree = (id: string) => !matches.includes(id);
  const wordsOf = ({ id, label, words }: ImportField) => [id, label, ...words].map(plain);
  const tests: ((field: ImportField, name: string, column: number) => boolean)[] = [
    (field, name) => wordsOf(field).includes(name),
    (field, name) => wordsOf(field).some((word) => word.length > 3 && name.includes(word)),
    ({ id, options, check }, _, column) => {
      const values = rows.slice(0, 50).flatMap(({ cells }) => cells[column]?.trim() || []);
      const fits = (value: string) => (options ? options.some((option) => plain(option) === plain(value)) : id === "email" && !check?.(value));
      return values.length > 0 && values.filter(fits).length / values.length > 0.6;
    },
  ];
  for (const test of tests) {
    names.forEach((name, column) => {
      if (matches[column]) return;
      const field = fields.find((one) => isFree(one.id) && test(one, plain(name), column));
      if (field) matches[column] = field.id;
    });
  }
  return matches;
}

export interface ImportRow {
  number: number;
  values: Record<string, string>;
}

/** Puts the cells under their fields. What people changed by hand wins. */
export function toRows(fields: ImportField[], rows: CsvRow[], matches: (string | null)[], edits: Record<string, string>): ImportRow[] {
  return rows.map(({ number, cells }) => ({
    number,
    values: Object.fromEntries(
      fields
        .filter(({ id }) => matches.includes(id))
        .map(({ id, options }) => {
          const value = (edits[`${number} ${id}`] ?? cells[matches.indexOf(id)] ?? "").trim();
          return [id, options?.find((option) => plain(option) === plain(value)) ?? value];
        }),
    ),
  }));
}

/** What is wrong, by row number and field id. Rows that are left out do not count. */
export function findProblems(fields: ImportField[], rows: ImportRow[], leftOut: ReadonlySet<number>) {
  const problems = new Map<number, Record<string, string>>();
  const seen = new Map<string, number>();
  for (const { number, values } of rows) {
    const found: Record<string, string> = {};
    for (const { id, label, required, options, unique, check } of fields) {
      const value = values[id];
      if (value === undefined) continue;
      if (!value) {
        if (required) found[id] = `${label} is missing`;
        continue;
      }
      const wrong = options && !options.includes(value) ? "Choose one" : check?.(value);
      if (wrong) found[id] = wrong;
      else if (unique && !leftOut.has(number)) {
        const key = `${id} ${value.toLowerCase()}`;
        if (seen.has(key)) found[id] = `Row ${seen.get(key)} has the same`;
        else seen.set(key, number);
      }
    }
    if (Object.keys(found).length) problems.set(number, found);
  }
  return problems;
}
