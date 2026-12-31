"use client";

import { CelebrateButton } from "@/components/presets/celebrate-button";
import { photos } from "@/registry/examples/cover-flow/photos";

export default function CelebrateButtonBasic() {
  return (
    <article className="w-full max-w-sm overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box)">
      <img src={photos.autumn(768, 432)} alt="A path under trees with orange leaves" className="aspect-video w-full bg-muted object-cover" />
      <div className="p-5">
        <h3 className="text-xl font-semibold tracking-tight">Your app is ready</h3>
        <p className="mt-1 text-sm text-pretty text-muted-foreground">All 214 tests passed, and the address is set up. After this, everybody can use it.</p>
        <CelebrateButton
          size="lg"
          className="mt-6 w-full"
          words={{ working: "Going live", done: "Your app is live" }}
          // Stands in for your server.
          onAction={() => new Promise((done) => setTimeout(done, 1200))}
        >
          Go live
        </CelebrateButton>
      </div>
    </article>
  );
}
