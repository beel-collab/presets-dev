import { Terminal, TerminalLine } from "@/components/presets/terminal";

export default function TerminalBasic() {
  return (
    <Terminal
      title="~/projects/shop"
      className="max-w-2xl"
      commands={[
        {
          command: "npm run setup",
          wait: 400,
          output: ["Found 14 pages and 3 functions.", <TerminalLine key="config" tone="success">Wrote site.json</TerminalLine>],
        },
        {
          command: "npm run deploy",
          wait: 1200,
          output: [
            "Built 14 pages in 6.2 s",
            "Uploaded 38 files, 1.2 MB",
            <TerminalLine key="live" tone="success">
              Live at <span className="text-blue-ink">https://shop.presets.example</span>
            </TerminalLine>,
          ],
        },
      ]}
    />
  );
}
