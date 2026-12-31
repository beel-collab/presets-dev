import { render } from "@testing-library/react";
import axe from "axe-core";
import { existsSync } from "node:fs";
import { type ComponentType, StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import type { Item } from "@/registry/docs";

// Every example on the website, opened once. New pieces are tested as soon as they are in the docs.
const files = import.meta.glob<Record<string, ComponentType>>(["../registry/examples/**/*.tsx", "../registry/blocks/*.tsx", "../registry/screens/*.tsx"]);
const problems: unknown[][] = [];

/** Opens every example of these pieces. */
export function openAll(items: Item[]) {
  beforeEach(() => {
    problems.length = 0;
    for (const kind of ["error", "warn"] as const) vi.spyOn(console, kind).mockImplementation((...words) => void problems.push(words));
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe.each(items.map((item) => [item.name, item] as const))("%s", (_, item) => {
    test.each(item.examples.map(({ file }) => file))("%s opens without errors", async (file) => {
      const code = await files[`../registry/${file}`]();
      const own = file.slice(file.lastIndexOf("/") + 1, -4).replace(/(?:^|-)(\w)/g, (_, letter: string) => letter.toUpperCase());
      const Example = code.default ?? code[own];
      const { container, unmount } = render(
        <StrictMode>
          <Example />
        </StrictMode>,
      );
      expect(container.firstChild).not.toBeNull();
      const { violations } = await axe.run(container, {
        // These need real styles, such as what a narrow page hides.
        rules: { region: { enabled: false }, "landmark-unique": { enabled: false }, "landmark-no-duplicate-banner": { enabled: false }, "color-contrast": { enabled: false }, "target-size": { enabled: false } },
      });
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html.slice(0, 200)}`)).toEqual([]);
      // Every photo has to be cut by scripts/make-photos.mjs in the size the example asks for.
      // The public repository has no photos, so there is nothing to look for.
      const photos = (existsSync("public/photos") && document.body.innerHTML.match(/\/photos\/[\w-]+\.webp/g)) || [];
      expect(photos.filter((photo) => !existsSync(`public${photo}`))).toEqual([]);
      unmount();
      expect(problems).toEqual([]);
    });
  });
}
