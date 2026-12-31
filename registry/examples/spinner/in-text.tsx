import { Spinner } from "@/components/presets/spinner";

export default function SpinnerInText() {
  return (
    <ul className="w-full max-w-sm divide-y rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm">
      <li className="flex items-center gap-3 px-4 py-3">
        <Spinner status="done" className="size-4" />
        Read 14 pages
      </li>
      <li className="flex items-center gap-3 px-4 py-3">
        <Spinner variant="dots" className="size-4" />
        Looking for dates and names
      </li>
      <li className="flex items-center gap-3 px-4 py-3 text-muted-foreground">
        <span aria-hidden="true" className="size-4 shrink-0 rounded-full border-2 border-foreground/15" />
        Write a summary
      </li>
    </ul>
  );
}
