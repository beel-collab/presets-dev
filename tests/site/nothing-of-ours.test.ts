import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import registry from "../../registry.json";

const files = [...new Set(registry.items.flatMap(({ files = [] }) => files.map(({ path }) => path)))];
/** Everything people read or press, without the comments. */
const code = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|(?<=^|\s)\/\/.*$/gm, "");

/** Links to a place inside the same piece, which has an element with this id. */
const inside = ["#main", "#docs", "#docs-page", "#docs-main", "#help", "#help-main", "#talk", "#directory", "#roadmap"];

test.each(files)("%s brings nothing of ours to the website of somebody else", (file) => {
  const text = code(file);
  // Our logo, our address and words that mark a sample.
  expect(text).not.toMatch(/M4 0H7a40|presets\.dev|Sample content/);
  // A link that goes nowhere. The address has to be a prop.
  const links = [...text.matchAll(/[hH]ref(?:=|: ?| = )"(#[^"]*)"/g)].map(([, href]) => href);
  expect(links.filter((href) => !inside.includes(href))).toEqual([]);
});
