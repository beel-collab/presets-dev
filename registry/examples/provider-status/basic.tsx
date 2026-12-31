import { Card } from "@/components/presets/card";
import { ProviderStatus } from "@/components/presets/provider-status";
import { providers } from "./sample";

export default function ProviderStatusBasic() {
  return (
    <Card className="w-full max-w-3xl pb-3">
      <ProviderStatus providers={providers} />
    </Card>
  );
}
