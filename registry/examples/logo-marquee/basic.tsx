import { LogoMarquee } from "@/components/presets/logo-marquee";
import { tools } from "@/registry/examples/logos/tools";

export default function LogoMarqueeBasic() {
  return <LogoMarquee title="Works with the tools you use" companies={tools.map(({ name, logo }) => ({ name, logo: <span className="text-xl font-semibold tracking-tight">{logo}</span> }))} />;
}
