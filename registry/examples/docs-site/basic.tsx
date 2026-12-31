import { DocsSite } from "@/components/presets/docs-site";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { pages, product } from "./sample";

export default function DocsSiteBasic() {
  return <DocsSite product={product} logo={<PresetsLogo />} pages={pages} appHref="https://app.presets.example" />;
}
