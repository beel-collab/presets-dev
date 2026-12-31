import { RegionMap } from "@/components/presets/region-map";
import { europe } from "@/components/presets/region-map-europe";
import { countries, measures } from "./sample";

export default function RegionMapEurope() {
  return <RegionMap title="Customers by country" map={europe} measures={measures} regions={countries} />;
}
