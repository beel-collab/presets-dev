import { Logos } from "@/components/presets/logos";
import { tools } from "./tools";

export default function LogosBasic() {
  return <Logos title="Works with the tools you use" companies={tools.slice(0, 6)} />;
}
