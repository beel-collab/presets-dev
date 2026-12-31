import { SiteHeaderLarge } from "@/components/presets/site-header-large";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { action, menus, signIn } from "./menus";

export default function SiteHeaderLargeBasic() {
  return <SiteHeaderLarge logo={<PresetsLogo />} homeHref="#top" menus={menus} signIn={signIn} action={action} current="#pricing" />;
}
