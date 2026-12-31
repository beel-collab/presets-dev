import { Button } from "@/components/presets/button";
import { EmptyState } from "@/components/presets/empty-state";
import { AppLogo } from "@/registry/examples/logos/app-logo";

export default function EmptyStateOwnArt() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <EmptyState
        title="Connect GitHub to see pull requests"
        description="You choose the repositories. We ask for read access only."
        action={<Button>Connect GitHub</Button>}
        art={
          <span className="grid size-10 place-items-center rounded-lg border bg-card">
            <AppLogo app="github" className="size-5" />
          </span>
        }
      />
    </div>
  );
}
