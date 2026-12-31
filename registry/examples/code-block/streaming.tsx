"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/presets/button";
import { CodeBlock } from "@/components/presets/code-block";

const code = `import csv
from collections import defaultdict


def totals_by_customer(path: str) -> dict[str, float]:
    """Add up the paid invoices of each customer."""
    totals = defaultdict(float)
    with open(path, newline="") as file:
        for row in csv.DictReader(file):
            if row["status"] == "paid":
                totals[row["customer"]] += float(row["amount"])
    return dict(totals)


for name, total in totals_by_customer("invoices.csv").items():
    print(f"{name}: {total:,.2f}")`;

export default function CodeBlockStreaming() {
  const [length, setLength] = useState(code.length);
  const writing = length < code.length;

  useEffect(() => {
    if (!writing) return;
    const timer = setTimeout(() => setLength(length + 4), 24);
    return () => clearTimeout(timer);
  }, [writing, length]);

  return (
    <div className="w-full max-w-2xl">
      <div className="min-h-113">
        <CodeBlock title="totals.py" lang="python" code={code.slice(0, length)} />
      </div>
      <Button variant="secondary" size="sm" className="mt-3" onClick={() => setLength(0)}>
        Write it again
      </Button>
    </div>
  );
}
