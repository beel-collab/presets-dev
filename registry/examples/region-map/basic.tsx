import { RegionMap } from "@/components/presets/region-map";
import { usa } from "@/components/presets/region-map-usa";
import { measures, states } from "./sample";

export default function RegionMapBasic() {
  return <RegionMap title="Customers by state" map={usa} measures={measures} regions={states} picked={["CA", "TX"]} />;
}
