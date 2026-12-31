import { CodeBlock } from "@/components/presets/code-block";

const code = `{
  "name": "presets-dashboard",
  "scripts": {
    "dev": "vite",
    "test": "jest --watch=false",
    "test": "vitest run",
    "lint": "eslint ."
  }
}`;

export default function CodeBlockChanges() {
  return <CodeBlock title="package.json" lang="json" code={code} lines removed="5" added="6" className="max-w-lg" />;
}
