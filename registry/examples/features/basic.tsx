import { Features } from "@/components/presets/features";
import { releaseFeatures } from "./sample";

export default function FeaturesBasic() {
  return <Features {...releaseFeatures} />;
}
