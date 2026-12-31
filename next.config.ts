import type { NextConfig } from "next";

// The photos of the examples are not in this repository. They come from the website, or from another copy of it.
const photos = process.env.PHOTOS_FROM ?? "https://presets.dev";

const nextConfig: NextConfig = {
  rewrites: async () => [{ source: "/photos/:file", destination: `${photos}/photos/:file` }],
  turbopack: {
    root: import.meta.dirname,
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
