import { LogoGrid } from "@/components/presets/logo-grid";
import { type App, AppLogo } from "@/registry/examples/logos/app-logo";

const models: App[] = ["claude", "openai", "gemini", "mistral", "hugging-face"];
const logos = models.map((app) => ({ name: app, logo: <AppLogo app={app} title className="size-9" /> }));

export default function LogoGridStill() {
  return <LogoGrid logos={logos} columns={3} aria-label="Works with these models" className="mx-auto max-w-2xl" />;
}
