import { Terminal, TerminalLine } from "@/components/presets/terminal";

export default function TerminalFailed() {
  return (
    <Terminal
      title="Fix a failed push"
      className="max-w-2xl"
      autoPlay={false}
      commands={[
        {
          command: "npm run deploy",
          output: [
            <TerminalLine key="error" tone="error">Your key ended on March 3.</TerminalLine>,
            "Sign in again to get a new one.",
          ],
        },
        { command: "npm run login", output: ["Open the link in your mail.", <TerminalLine key="in" tone="success">Signed in as Lena Hoff</TerminalLine>] },
      ]}
    />
  );
}
