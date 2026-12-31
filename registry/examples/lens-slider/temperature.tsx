import { LensSlider } from "@/components/presets/lens-slider";

export default function LensSliderTemperature() {
  return <LensSlider className="max-w-sm" label="Keep the server room between" min={12} max={32} step={0.5} defaultValue={[18, 24.5]} format={{ style: "unit", unit: "celsius" }} />;
}
