import { RegionMap } from "@/components/presets/region-map";
import { countries, measures, tiles } from "./sample";

export default function RegionMapTiles() {
  return <RegionMap title="Customers by country" map={tiles} measures={measures} regions={countries} picked={["DK", "PL"]} />;
}
