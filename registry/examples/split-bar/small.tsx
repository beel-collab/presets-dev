import { SplitBar } from "@/components/presets/split-bar";

const storage = [
  { label: "Uploads", value: 41.2 },
  { label: "Backups", value: 28.6 },
  { label: "Logs", value: 7.4 },
  { label: "Free", value: 22.8 },
];

export default function SplitBarSmall() {
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <p className="flex justify-between text-sm">
        <span className="font-medium">Storage</span>
        <span className="text-muted-foreground">77 of 100 GB used</span>
      </p>
      <SplitBar size="sm" label="Storage" data={storage} format={{ style: "unit", unit: "gigabyte" }} />
    </div>
  );
}
