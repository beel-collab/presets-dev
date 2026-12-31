import { Gauge } from "@/components/presets/gauge";

export default function GaugeBar() {
  return (
    <div className="flex w-full max-w-md flex-col gap-10">
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Server load</p>
        <Gauge
          label="Server load"
          variant="bar"
          value={0.62}
          max={1}
          zones={[{ name: "Normal", upTo: 0.7, tone: "good" }, { name: "Busy", upTo: 0.9, tone: "warning" }, { name: "Full", tone: "bad" }]}
          format={{ style: "percent" }}
        />
      </div>
      <div>
        <p className="mb-2 text-sm text-muted-foreground">Raised so far</p>
        <Gauge
          label="Raised so far"
          variant="bar"
          value={18400}
          max={30000}
          target={25000}
          targetLabel="Goal"
          format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        />
      </div>
    </div>
  );
}
