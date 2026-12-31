import { AgentSteps } from "@/components/presets/agent-steps";

export default function AgentStepsNested() {
  return (
    <AgentSteps
      className="max-w-lg"
      title="Move all orders to the new database"
      steps={[
        { id: "1", title: "Save a copy of the old database", status: "done", startedAt: 0, endedAt: 4200 },
        {
          id: "2",
          title: "Check the new tables",
          status: "done",
          startedAt: 4200,
          endedAt: 68_000,
          steps: [
            { id: "2a", title: "Look for missing columns", status: "done" },
            { id: "2b", title: "Copy 100 orders as a test", status: "done" },
          ],
        },
        {
          id: "3",
          title: "Copy the data",
          status: "running",
          detail: "212,000 of 480,000 rows",
          steps: [
            { id: "3a", title: "Customers", status: "done", startedAt: 0, endedAt: 12_000 },
            { id: "3b", title: "Orders", status: "running" },
            { id: "3c", title: "Refunds", status: "failed", detail: "14 refunds have no order" },
          ],
        },
        { id: "4", title: "Tell the support team", status: "skipped", detail: "They already know" },
        { id: "5", title: "Switch the app to the new database" },
      ]}
    />
  );
}
