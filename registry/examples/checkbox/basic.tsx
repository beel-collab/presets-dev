import { Checkbox } from "@/components/presets/checkbox";

const parts = [
  { id: "photos", name: "Photos and files", size: "2.4 GB", on: true },
  { id: "comments", name: "Comments", size: "18 MB", on: true },
  { id: "history", name: "Older versions", size: "6.1 GB", on: false },
];

export default function CheckboxBasic() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) px-4 pt-4 pb-1">
      <h3 className="font-semibold">Copy this project</h3>
      <p className="mt-1 pb-3.5 text-sm text-muted-foreground">Choose what comes along.</p>
      {parts.map(({ id, name, size, on }) => (
        <label key={id} className="flex cursor-pointer items-center gap-3.5 border-t py-3.5 text-sm font-medium">
          <Checkbox name={id} defaultChecked={on} />
          <span className="min-w-0 flex-1">{name}</span>
          <span className="font-normal text-muted-foreground tabular-nums">{size}</span>
        </label>
      ))}
    </div>
  );
}
