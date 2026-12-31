import { Pricing } from "@/components/presets/pricing";
import { releasePlans } from "./sample";

export default function PricingBasic() {
  return <Pricing title="Simple pricing for every team" text="Start for free. Upgrade when your team grows." plans={releasePlans} />;
}
