import { Button } from "@/components/presets/button";
import { ContextMeterButton } from "@/components/presets/context-meter";

export default function ContextMeterInBar() {
  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card shadow-(--shadow-box) p-2">
      <p className="px-2 pt-1 pb-6 text-sm text-muted-foreground">Ask about your files</p>
      <div className="flex items-center justify-between">
        <ContextMeterButton
          limit={128_000}
          parts={[
            { name: "Instructions", value: 2_100 },
            { name: "Files", value: 31_400 },
            { name: "Chat", value: 14_700 },
          ]}
        />
        <Button size="sm">Send</Button>
      </div>
    </div>
  );
}
