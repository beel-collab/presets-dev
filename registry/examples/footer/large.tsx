import { Footer } from "@/components/presets/footer";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { MonthlyLetter } from "./letter";
import { columns, social, to } from "./sample";

export default function FooterLarge() {
  return (
    <Footer layout="large" logo={<PresetsLogo />} homeHref="#top" text="Plan it. Ship it. Go home on time." columns={columns} legal={["Privacy", "Terms", "Cookies"].map(to)} social={social} copyright="© 2026 Presets">
      <MonthlyLetter />
    </Footer>
  );
}
