import { ExpandingSearch } from "@/components/presets/expanding-search";

export default function ExpandingSearchStart() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 text-sm">
      <ExpandingSearch aria-label="Search bugs" placeholder="Number or title" defaultValue="login" width="13rem" />
      <span className="truncate text-muted-foreground">4 open bugs</span>
    </div>
  );
}
