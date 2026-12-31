import { AvatarGroup } from "@/components/presets/avatar-group";

const people = [
  { name: "Lena Hoff", note: "Design lead", here: true },
  { name: "Owen Adams", note: "Engineering", here: true },
  { name: "Paige Nash", note: "Product" },
  { name: "Sam Ortiz", note: "Engineering", here: true },
  { name: "Jonas Weber", note: "Marketing" },
  { name: "Mia Castell", note: "Support" },
  { name: "Tyler Hart", note: "Engineering", here: true },
  { name: "Elin Berg", note: "Finance" },
];

export default function AvatarGroupBasic() {
  return (
    <div className="flex w-full max-w-md items-center gap-3 rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-4 text-card-foreground">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-orange-soft text-orange-ink">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 21V4c4-2 7 2 14 0v10c-7 2-10-2-14 0" />
        </svg>
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-medium">Spring launch</h3>
        <p className="mt-0.5 truncate text-sm text-muted-foreground">Due May 14</p>
      </div>
      <AvatarGroup label="Project members" people={people} max={3} />
    </div>
  );
}
