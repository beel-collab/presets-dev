import { SiteHeader } from "@/components/presets/site-header";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { action, links } from "./sample";

export default function SiteHeaderBasic() {
  return <SiteHeader logo={<PresetsLogo />} homeHref="#top" links={links} action={action} />;
}
