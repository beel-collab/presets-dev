import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { StatsBand } from "@/components/presets/stats-band";

const stats = [{ value: 96, suffix: "%", label: "Builds that pass", proof: "In March", picture: { type: "dots" as const } }];

test.each(["cards", "plain", "divided"] as const)("%s has the finished number before any script runs", (layout) => {
  const html = renderToStaticMarkup(<StatsBand title="In numbers" stats={stats} layout={layout} />);
  expect(html).toContain('<span class="sr-only">96%</span>');
  // Only the plain one leaves the small pictures out.
  expect(html.includes("grid-cols-[repeat(25,auto)]")).toBe(layout !== "plain");
});
