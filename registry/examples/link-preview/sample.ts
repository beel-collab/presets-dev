import type { LinkInfo } from "@/components/presets/link-preview";
import { photos } from "@/registry/examples/cover-flow/photos";

/** Sample pages. In your app, the server reads them from the page behind the link. */
export const pages: Record<string, LinkInfo> = {
  "https://presets.example/changelog/5-0": { site: "Presets", title: "Presets 5.0: agents that review your code", description: "Also new: shared drafts and a dark mode.", picture: photos.aurora(1040, 544) },
  "https://blog.presets.example/faster-builds": { site: "Presets blog", title: "How we made builds three times faster", description: "From 120 to 40 seconds.", picture: photos.dune(1040, 544) },
  "https://status.presets.example/march-20": { site: "Presets status", title: "Planned work on Saturday, March 20", description: "No builds from 6:00 to 6:20." },
};

// Stands in for your server.
export async function loadLink(url: string) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return pages[url] ?? null;
}
