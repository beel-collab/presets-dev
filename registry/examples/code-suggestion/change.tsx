"use client";

import { CodeSuggestion } from "@/components/presets/code-suggestion";

const code = `export async function loadInvoice(id: string, signal: AbortSignal) {
  const answer = await fetch(\`/api/invoices/\${id}\`, { signal });
  if (!answer.ok) return null;
  return answer.json();
}`;
const old = "  if (!answer.ok) return null;";
const from = code.indexOf(old);

export default function CodeSuggestionChange() {
  return (
    <CodeSuggestion
      file="load-invoice.ts"
      defaultValue={code}
      defaultSuggestion={{ from, to: from + old.length, text: "  if (answer.status === 404) return null;\n  if (!answer.ok) throw new Error(`The invoice did not load: ${answer.status}`);" }}
      // Stands in for your server. It has only this one idea.
      suggest={async () => null}
      className="max-w-3xl"
    />
  );
}
