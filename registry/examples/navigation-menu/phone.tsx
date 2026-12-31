import { Button } from "@/components/presets/button";
import type { NavigationItem } from "@/components/presets/navigation-menu";
import { NavigationMenuPhone } from "@/components/presets/navigation-menu-phone";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const items: NavigationItem[] = [
  {
    label: "Guides",
    groups: [
      {
        links: [
          { label: "Deployments", href: "#deployments", description: "Go live, and go back." },
          { label: "Domains", href: "#domains", description: "Use your own address." },
          { label: "Secrets", href: "#secrets", description: "Keep keys out of your code." },
        ],
      },
    ],
  },
  {
    label: "Account",
    groups: [
      {
        links: [
          { label: "Team", href: "#team", description: "Invite people and choose roles." },
          { label: "Billing", href: "#billing", description: "Seats, cards and invoices." },
        ],
      },
    ],
  },
  { label: "Status", href: "#status" },
];

export default function NavigationMenuPhoneOnly() {
  return (
    <div className="flex w-full max-w-sm items-center justify-between rounded-xl bg-muted py-2 pr-2 pl-4">
      <PresetsLogo />
      <NavigationMenuPhone items={items} current="#domains" brand={<PresetsLogo />} actions={<Button>Contact support</Button>} />
    </div>
  );
}
