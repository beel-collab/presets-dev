import { Footer } from "@/components/presets/footer";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { MonthlyLetter } from "./letter";
import { columns, social, to } from "./sample";

export default function FooterBasic() {
  return (
    <Footer
      logo={<PresetsLogo />}
      homeHref="#top"
      text="Release planning for small teams."
      columns={columns}
      legal={["Privacy", "Terms", "Cookies"].map(to)}
      social={social}
      copyright="© 2026 Presets"
    >
      <MonthlyLetter />
    </Footer>
  );
}
