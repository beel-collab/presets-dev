import { Card } from "@/components/presets/card";
import { TiltCard, TiltLayer } from "@/components/presets/tilt-card";
import { type App, AppLogo } from "@/registry/examples/logos/app-logo";

const apps: { app: App; name: string; text: string }[] = [
  { app: "slack", name: "Slack", text: "Agents answer in your channels" },
  { app: "figma", name: "Figma", text: "Turns a frame into a component" },
  { app: "github", name: "GitHub", text: "Reviews every pull request" },
];

export default function TiltCardProducts() {
  return (
    <ul className="grid w-full max-w-3xl grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-5">
      {apps.map(({ app, name, text }) => (
        <li key={name} className="grid">
          <TiltCard tilt={6}>
            <Card className="relative gap-0 p-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
              <div className="grid aspect-3/2 place-items-center rounded-lg bg-muted">
                <TiltLayer depth={8}>
                  <AppLogo app={app} className="size-14" />
                </TiltLayer>
              </div>
              <div className="p-2 pt-3 text-sm">
                <a href={`#${app}`} className="font-medium outline-none after:absolute after:inset-0 after:rounded-xl">
                  {name}
                </a>
                <p className="mt-0.5 text-muted-foreground">{text}</p>
              </div>
            </Card>
          </TiltCard>
        </li>
      ))}
    </ul>
  );
}
