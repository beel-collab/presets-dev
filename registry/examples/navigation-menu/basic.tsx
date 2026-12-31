import { Button } from "@/components/presets/button";
import { NavigationMenu, type NavigationItem } from "@/components/presets/navigation-menu";
import { NavigationMenuPhone } from "@/components/presets/navigation-menu-phone";
import { photos } from "@/registry/examples/cover-flow/photos";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const items: NavigationItem[] = [
  {
    label: "Build",
    groups: [
      {
        label: "Get started",
        links: [
          { label: "Quickstart", href: "#quickstart", description: "Your first app in five minutes.", icon: <svg viewBox="0 0 24 24" {...line}><path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z" /></svg> },
          { label: "Templates", href: "#templates", description: "Start from an app that works.", icon: <svg viewBox="0 0 24 24" {...line}><path d="M4.5 5h15v14h-15ZM4.5 9.5h15M10 9.5V19" /></svg> },
          { label: "Examples", href: "#examples", description: "Small apps to read and copy.", icon: <svg viewBox="0 0 24 24" {...line}><path d="M6 3.5h8l4 4v13H6ZM14 3.5v4h4M10.5 12l-2 2 2 2M13.5 12l2 2-2 2" /></svg> },
        ],
      },
      {
        label: "Look it up",
        links: [
          { label: "API", href: "#api", description: "Every request, with an example.", icon: <svg viewBox="0 0 24 24" {...line}><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" /></svg> },
          { label: "Command line", href: "#cli", description: "Deploy without the browser.", icon: <svg viewBox="0 0 24 24" {...line}><path d="M3.5 5h17v14h-17ZM7 9.5l2.5 2.5L7 14.5M12 14.5h4" /></svg> },
          { label: "Webhooks", href: "#webhooks", description: "Hear about every deployment.", icon: <svg viewBox="0 0 24 24" {...line}><path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6ZM10 19.5a2.2 2.2 0 0 0 4 0" /></svg> },
        ],
      },
    ],
    // Use your own pictures in your app.
    feature: { label: "Version 4.2", href: "#version-4-2", badge: "New", description: "Passkeys and import from CSV.", picture: <img src={photos.coast(560, 328)} alt="" /> },
  },
  {
    label: "Agents",
    groups: [
      {
        links: [
          { label: "Jobs", href: "#jobs", description: "What an agent does, and when." },
          { label: "Tests", href: "#tests", description: "Try it before people use it." },
          { label: "Runs", href: "#runs", description: "Every step, with its cost." },
        ],
      },
    ],
  },
  {
    label: "Learn",
    groups: [
      { label: "Step by step", links: [{ label: "Guides", href: "#guides", description: "One job on each page." }, { label: "Talks", href: "#talks", description: "Every first Thursday." }] },
      { label: "Keep up", links: [{ label: "Changelog", href: "#changelog", description: "What is new, week by week." }, { label: "Blog", href: "#blog", description: "How we build Presets." }] },
    ],
  },
  { label: "Pricing", href: "#pricing" },
];

export default function NavigationMenuBasic() {
  return (
    <div className="@container flex w-full justify-center">
      <NavigationMenu items={items} current="#tests" className="@max-md:hidden" />
      <NavigationMenuPhone items={items} current="#tests" className="@md:hidden" brand={<PresetsLogo />} actions={<Button>Start for free</Button>} />
    </div>
  );
}
