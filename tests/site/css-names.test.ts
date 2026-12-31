import { globSync, readFileSync } from "node:fs";
import { basename } from "node:path";
import { expect, test } from "vitest";

const files = globSync("registry/{components,blocks,screens}/*.tsx").map((path) => ({ path, name: basename(path, ".tsx"), text: readFileSync(path, "utf8") }));
const setsUp = /@property\s+(--[\w-]+)/g;

// @property counts for the whole page. A short name such as --at breaks every other piece that uses the same name for something else.
test("a variable with a type is used by one piece only", () => {
  const clashes = files.flatMap(({ name, text }) =>
    [...text.matchAll(setsUp)].flatMap(([, variable]) => {
      // The files of one piece share their first word, and the variable has it too, such as --roadmap-day in roadmap-chart and roadmap-bar.
      const others = files.filter((file) => file.name !== name && !variable.startsWith(`--${file.name.split("-")[0]}`) && new RegExp(`${variable}(?![\\w-])`).test(file.text));
      return others.map((file) => `${variable} of ${name} is also in ${file.name}`);
    }),
  );
  expect(clashes).toEqual([]);
});
