import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { UsageMeter } from "@/components/presets/usage-meter";

export default function UsageMeterBasic() {
  return (
    <Card className="w-full max-w-md">
      <UsageMeter
        size="lg"
        label="Storage"
        limit={100}
        format={{ style: "unit", unit: "gigabyte" }}
        parts={[
          { label: "Uploads", value: 47.4 },
          { label: "Build files", value: 23.2 },
          { label: "Logs", value: 9.1 },
          { label: "Backups", value: 4.8 },
        ]}
        action={<Button size="sm">Get more space</Button>}
      />
    </Card>
  );
}
