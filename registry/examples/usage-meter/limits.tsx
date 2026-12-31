import { Button } from "@/components/presets/button";
import { UsageMeter } from "@/components/presets/usage-meter";

export default function UsageMeterLimits() {
  return (
    <div className="grid w-full max-w-md gap-10">
      <UsageMeter label="Seats" limit={20} parts={[{ label: "People", value: 18 }]} />
      <UsageMeter
        label="Agent runs this month"
        limit={10_000}
        parts={[
          { label: "Code review", value: 7420 },
          { label: "Support", value: 3105 },
          { label: "Release notes", value: 890 },
        ]}
        action={<Button size="sm">Raise the limit</Button>}
      />
    </div>
  );
}
