import { CodeDiff } from "@/components/presets/code-diff";
import { after, before } from "./files";

export default function CodeDiffSplit() {
  return <CodeDiff file="src/orders/total.ts" before={before} after={after} context={2} />;
}
