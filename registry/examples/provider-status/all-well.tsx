import { ProviderStatus } from "@/components/presets/provider-status";
import { providers } from "./sample";

// A service without trouble needs no state and no problem. The logo, the models and the speed can be left out too.
const well = providers.filter(({ state }) => !state).map(({ id, name, days, uptime }) => ({ id, name, days, uptime }));

export default function ProviderStatusAllWell() {
  return <ProviderStatus providers={well} className="max-w-md" />;
}
