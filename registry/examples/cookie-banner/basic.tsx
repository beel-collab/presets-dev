"use client";

import { Button } from "@/components/presets/button";
import { CookieBanner } from "@/components/presets/cookie-banner";
import { openCookieSettings, useCookieChoice } from "@/components/presets/cookie-choice";
import { photos } from "@/registry/examples/cover-flow/photos";
import { PresetsLogo } from "@/registry/examples/logos/presets";

const kinds = [
  { id: "needed", name: "Needed", description: "Keeps you signed in.", required: true },
  { id: "statistics", name: "Statistics", description: "Counts visits, so we know which posts people read." },
  { id: "marketing", name: "Marketing", description: "Lets other sites show you our offers." },
];

const posts = [
  { name: "What is new in 4.2", photo: photos.lake(400, 240) },
  { name: "How we test agents", photo: photos.dune(400, 240) },
  { name: "A calmer week on call", photo: photos.forest(400, 240) },
];

// Only this example needs its own key and remember={false}, so you can try it again.
const storageKey = "example-cookies";

export default function CookieBannerBasic() {
  const choice = useCookieChoice(storageKey);
  const allowed = kinds.filter(({ id, required }) => !required && choice?.[id]).map(({ name }) => name.toLowerCase());

  return (
    <div className="relative flex h-144 w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <div className="flex-1 p-4 sm:p-6">
        <PresetsLogo className="size-10" />
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">Notes from the people who build Presets. A new post every second Tuesday.</p>
        <ul className="mt-6 grid grid-cols-3 gap-3 text-sm font-medium">
          {posts.map(({ name, photo }) => (
            <li key={name}>
              <img src={photo} alt="" className="mb-2 h-24 w-full rounded-lg bg-muted object-cover" />
              {name}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 border-t px-4 py-2 text-sm text-muted-foreground sm:px-6">
        <p>{choice ? `You allowed: ${["needed", ...allowed].join(", ")}.` : "No answer yet."}</p>
        <Button variant="link" size="sm" className="px-0" onClick={() => openCookieSettings(storageKey)}>
          Cookie settings
        </Button>
      </div>
      {/* On a real site, leave out className. Then it sits in the corner of the window. */}
      <CookieBanner kinds={kinds} policyHref="#" storageKey={storageKey} remember={false} className="absolute max-h-[calc(100%-1.5rem)]" />
    </div>
  );
}
