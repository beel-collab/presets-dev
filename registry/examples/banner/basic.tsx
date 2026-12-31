import { Banner } from "@/components/presets/banner";
import { Button } from "@/components/presets/button";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const messages = [
  { id: "version-4-2", text: "Version 4.2 is here.", link: { label: "See more", href: "#new" } },
  { id: "meetup-berlin", text: "Meet us in Berlin on March 4.", link: { label: "Save a seat", href: "#berlin" } },
  { id: "status-page", text: "Our status page has a new address.", link: { label: "Open it", href: "#status" } },
];

export default function BannerBasic() {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-transparent bg-background shadow-(--shadow-box)">
      <Banner messages={messages} />
      <div className="flex h-12 items-center justify-between border-b px-4 sm:px-5">
        <PresetsLogo />
        <Button size="sm" variant="secondary">
          Sign in
        </Button>
      </div>
      <div className="grid gap-8 px-4 py-10 sm:grid-cols-[1.1fr_1fr] sm:items-center sm:px-5">
        <div>
          <p className="max-w-sm text-2xl font-semibold tracking-tight text-balance sm:text-3xl">From pull request to live in minutes</p>
          <p className="mt-3 max-w-sm text-sm text-pretty text-muted-foreground">Every change gets its own address, so your team can try it before your customers do.</p>
        </div>
        <div className="grid gap-2 text-sm font-medium">
          <p className="rounded-lg bg-green-soft px-4 py-3 text-green-ink">Keep the cart at sign-in: live</p>
          <p className="rounded-lg bg-yellow-soft px-4 py-3 text-yellow-ink sm:ml-5">New date library: 38 of 52 tests</p>
          <p className="rounded-lg bg-pink-soft px-4 py-3 text-pink-ink">Dark mode: waits for a review</p>
        </div>
      </div>
    </div>
  );
}
