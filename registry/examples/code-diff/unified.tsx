import { CodeDiff } from "@/components/presets/code-diff";

const before = `# Refunds

You can send an item back within 14 days.
The item must be in its box.

We pay you back within 10 days.`;

const after = `# Refunds

You can send an item back within 30 days.
Used items are fine, as long as nothing is broken.

We pay you back within 3 days of getting the item.
Sale items cannot be sent back.`;

export default function CodeDiffText() {
  return <CodeDiff className="max-w-2xl" file="help/refunds.md" before={before} after={after} defaultView="unified" />;
}
