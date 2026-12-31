import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";

export default function EmptyStateBasic() {
  return (
    <div className="w-full max-w-2xl rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <h3 className="border-b px-4 py-3.5 font-semibold">Agents</h3>
      <EmptyState
        as="h4"
        className="py-14"
        title="Add your first agent"
        description="An agent picks up issues, works in its own branch and opens a pull request when it is done."
        action={
          <>
            <Button>Add an agent</Button>
            <Button variant="ghost">Read the guide</Button>
          </>
        }
      />
    </div>
  );
}
