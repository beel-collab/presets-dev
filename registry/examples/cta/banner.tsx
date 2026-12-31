import { Cta } from "@/components/presets/cta";

export default function CtaBanner() {
  return <Cta layout="banner" title="Ready when your team is" text="Free for two people, for as long as you like." action={{ label: "Start for free", href: "#pricing" }} second={{ label: "See all plans", href: "#plans" }} />;
}
