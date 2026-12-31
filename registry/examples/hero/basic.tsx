import { Hero } from "@/components/presets/hero";
import { releaseHero } from "./sample";

export default function HeroBasic() {
  return <Hero {...releaseHero} />;
}
