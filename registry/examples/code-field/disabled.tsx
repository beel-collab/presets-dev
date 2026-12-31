import { CodeField } from "@/components/presets/code-field";

export default function CodeFieldDisabled() {
  return <CodeField disabled defaultValue="4821" length={4} aria-label="Door code" className="max-w-52" />;
}
