import { Approval } from "@/components/presets/approval";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export default function ApprovalDestructive() {
  return (
    <Approval
      className="max-w-md"
      agent={{ name: "Codex", icon: <AppLogo app="codex" /> }}
      title="Delete 3 old database backups"
      description="They cannot be brought back."
      destructive
      allowLabel="Delete 3 backups"
    >
      <ul className="grid gap-1 rounded-lg bg-muted px-3.5 py-2.5 font-mono text-xs/5 wrap-anywhere">
        <li>orders-2025-11-02.dump</li>
        <li>orders-2025-12-07.dump</li>
        <li>orders-2026-01-04.dump</li>
      </ul>
    </Approval>
  );
}
