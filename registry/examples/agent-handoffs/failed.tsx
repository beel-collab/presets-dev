import { AgentHandoffs } from "@/components/presets/agent-handoffs";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const start = Date.UTC(2026, 11, 28, 9, 0);

export default function AgentHandoffsFailed() {
  return (
    <AgentHandoffs
      className="max-w-md"
      title="Answer 14 questions about invoices"
      stops={[
        {
          id: "read",
          name: "Claude",
          icon: <AppLogo app="claude" className="text-[#d97757]" />,
          role: "Reads the questions",
          state: "done",
          detail: "11 answered, 3 left",
          startedAt: start,
          endedAt: start + 48_000,
          handoff: { reason: "Three people ask for a refund. Only the billing agent may do that.", items: [{ label: "3 conversations" }, { label: "Refund rules", icon: <AppLogo app="notion" /> }] },
        },
        {
          id: "refund",
          name: "Billing agent",
          role: "Pays back",
          state: "failed",
          detail: "One refund is above its limit of $200",
          startedAt: start + 48_000,
          endedAt: start + 71_000,
          handoff: { reason: "Two are paid back. Paige decides about the last one.", items: [{ label: "Refund, $340.00", icon: <AppLogo app="stripe" className="text-[#635bff]" /> }] },
        },
        { id: "person", name: "Paige Nash", role: "Decides", state: "asking", detail: "Waiting since 9:01" },
      ]}
    />
  );
}
