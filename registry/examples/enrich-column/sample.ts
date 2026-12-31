import type { EnrichRow, EnrichValue } from "@/components/presets/enrich-column";

export const rows: EnrichRow[] = [
  { id: "northbeam", name: "Northbeam", cells: ["northbeam.example", "140"] },
  { id: "tallybird", name: "Tallybird", cells: ["tallybird.example", "32"] },
  { id: "querykit", name: "Querykit", cells: ["querykit.example", "85"] },
  { id: "patchwell", name: "Patchwell", cells: ["patchwell.example", "410"] },
  { id: "loopdesk", name: "Loopdesk", cells: ["loopdesk.example", "18"] },
  { id: "stackline", name: "Stackline", cells: ["stackline.example", "230"] },
];

const page = (name: string, label: string) => ({ label, href: `#${name}` });

const found: Record<string, EnrichValue | string> = {
  northbeam: { text: "Next.js and Postgres", reason: "They write it in two job ads.", source: page("northbeam", "Jobs page") },
  tallybird: { text: "Rails", reason: "Their public code uses it.", source: page("tallybird", "GitHub") },
  querykit: { text: "Probably Go", reason: "One talk from 2024 says so. Nothing newer.", source: page("querykit", "Talk"), isUnsure: true },
  patchwell: { text: "Java and React", reason: "It is in their help pages.", source: page("patchwell", "Help pages") },
  loopdesk: "Their website says nothing about it",
  stackline: { text: "Next.js and Convex", reason: "Written on their blog in November.", source: page("stackline", "Blog") },
};

/** Stands in for your server, which would let a model read the website of each company. */
export async function lookUp({ row, signal }: { row: EnrichRow; prompt: string; signal: AbortSignal }): Promise<EnrichValue> {
  const place = rows.indexOf(row);
  await new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, 900 + ((place * 7) % 5) * 380);
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });
  const value = found[row.id];
  if (typeof value === "string") throw new Error(value);
  return value;
}

export const values = Object.fromEntries(Object.entries(found).filter((entry): entry is [string, EnrichValue] => typeof entry[1] !== "string"));
