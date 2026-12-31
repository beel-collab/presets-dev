import { Progress } from "@/components/presets/progress";

export default function ProgressUnknown() {
  return (
    <div className="flex w-full max-w-md flex-col gap-8">
      <Progress label="Reading your file" value={null} description="This takes up to a minute for large files." />
      <Progress shape="ring" size={24} label="Looking for duplicates" value={null} />
    </div>
  );
}
