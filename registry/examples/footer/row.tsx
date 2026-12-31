import { Footer } from "@/components/presets/footer";
import { PresetsLogo } from "@/registry/examples/logos/presets";
import { social, to } from "./sample";

export default function FooterRow() {
  return (
    <Footer
      logo={<PresetsLogo />}
      homeHref="#top"
      layout="row"
      columns={[{ title: "Pages", links: ["Features", "Pricing", "Guides", "Status", "Contact"].map(to) }]}
      legal={["Privacy", "Terms"].map(to)}
      social={social.slice(2)}
      copyright="© 2026 Presets"
    />
  );
}
