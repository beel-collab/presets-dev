import { photos as nature } from "@/registry/examples/cover-flow/photos";

// Use your own pictures in your app.
const photo = (name: keyof typeof nature) => nature[name](480, 640);
const more = { fjord: "/photos/fjord-480x640.webp", mirror: "/photos/mirror-480x640.webp", path: "/photos/path-480x640.webp" };

export const photos: Record<string, string> = {
  build: photo("lake"),
  oslo: more.fjord,
  hackathon: photo("coast"),
  release: photo("aurora"),
  jobs: photo("dune"),
  "on-call": photo("waterfall"),
  berlin: more.fjord,
  "demo-day": photo("forest"),
  security: more.mirror,
  agents: more.path,
  "docs-day": photo("autumn"),
  lisbon: more.fjord,
  "security-desk": more.mirror,
  party: photo("aurora"),
};
