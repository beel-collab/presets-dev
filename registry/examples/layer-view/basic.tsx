import { LayerView } from "@/components/presets/layer-view";
import { eventScreen } from "./sample";

export default function LayerViewBasic() {
  return <LayerView title="A whole conference on one screen" text="Every layer has one job." layers={eventScreen} />;
}
