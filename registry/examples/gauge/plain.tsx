import { Gauge } from "@/components/presets/gauge";

export default function GaugePlain() {
  return (
    <div className="flex flex-wrap justify-center gap-10">
      <Gauge label="Seats in use" value={38} max={50} />
      <Gauge label="Freezer temperature" value={null} min={-30} max={0} format={{ style: "unit", unit: "celsius" }} />
    </div>
  );
}
