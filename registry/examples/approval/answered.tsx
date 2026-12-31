import { Approval } from "@/components/presets/approval";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export default function ApprovalAnswered() {
  return (
    <div className="grid w-full max-w-md gap-3">
      <Approval agent={{ name: "Claude Code", icon: <AppLogo app="claude-code" /> }} title="Run npm test" decision={{ answer: "always" }}>
        <p className="rounded-lg bg-muted px-3.5 py-2.5 font-mono text-xs">npm test --run</p>
      </Approval>
      <Approval agent={{ name: "Cursor", icon: <AppLogo app="cursor" /> }} title="Merge pull request #482" decision={{ answer: "no", reason: "Wait until Paige has read it." }}>
        <p className="rounded-lg bg-muted px-3.5 py-2.5">Look up the tax rate once, into main</p>
      </Approval>
      <Approval agent={{ name: "Codex", icon: <AppLogo app="codex" /> }} title="Read the issues of the project Checkout" decision={{ answer: "once" }} />
    </div>
  );
}
