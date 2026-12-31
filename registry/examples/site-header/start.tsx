import { SiteHeader } from "@/components/presets/site-header";
import { ThemeSwitcher } from "@/components/presets/theme-switcher";

export default function SiteHeaderStart() {
  return (
    <SiteHeader
      layout="start"
      company="Yard Bikes"
      homeHref="#home"
      current="#repairs"
      links={[
        { label: "Repairs", href: "#repairs" },
        { label: "Rent a bike", href: "#rent" },
        { label: "Find us", href: "#find-us" },
      ]}
      action={{ label: "Book a check", href: "#book" }}
    >
      <ThemeSwitcher />
    </SiteHeader>
  );
}
