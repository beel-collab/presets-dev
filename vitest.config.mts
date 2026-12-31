import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  plugins: [
    {
      // In somebody's project all pieces are in one folder. Here they are in three.
      name: "pieces",
      enforce: "pre",
      resolveId(id) {
        const name = id.match(/^@\/components\/presets\/(.+)$/)?.[1];
        return name && ["components", "blocks", "screens"].flatMap((folder) => [".tsx", ".ts"].map((ending) => `${root}registry/${folder}/${name}${ending}`)).find((path) => existsSync(path));
      },
    },
  ],
  resolve: {
    alias: [
      { find: /^@\/registry\//, replacement: `${root}registry/` },
      { find: /^@\/(?!components\/presets\/)/, replacement: `${root}src/` },
    ],
  },
  test: {
    // The largest examples take a while on a busy computer.
    testTimeout: 20_000,
    environment: "jsdom",
    setupFiles: "./tests/setup.ts",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
