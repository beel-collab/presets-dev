import { Markdown } from "@/components/presets/markdown";

const text = `Web pages and mail open: [read the guide](https://example.com/guide).

Other addresses are only text: [press here](javascript:alert(1)).

HTML is shown, not run: <img src=x onerror=alert(1)> and <script>alert(1)</script>.

Pictures become links, so nothing loads by itself: ![sales chart](https://example.com/chart.png).`;

export default function MarkdownUnsafe() {
  return <Markdown text={text} className="w-full max-w-xl" />;
}
