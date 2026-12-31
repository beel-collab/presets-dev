import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { ChordChart } from "@/components/presets/chord-chart";
import { layoutChords } from "@/components/presets/chord-chart-layout";
import Basic from "@/registry/examples/chord-chart/basic";

const links = [
  { from: "A", to: "B", value: 10 },
  { from: "B", to: "A", value: 30 },
  { from: "C", to: "A", value: 20 },
  { from: "C", to: "C", value: 99 },
];

test("both directions become one band, and the circle is full", () => {
  const { groups, bands } = layoutChords(links, [], 0);
  expect(groups.map(({ name, out, in: into }) => [name, out, into])).toEqual([["A", 10, 50], ["B", 30, 10], ["C", 20, 0]]);
  expect(groups[2].end).toBeCloseTo(1);
  // B sends more, so it comes first.
  expect(bands[0]).toMatchObject({ a: 1, b: 0, there: 30, back: 10 });
  expect(bands[0].atA.end - bands[0].atA.start).toBeCloseTo(40 / 120);
  expect(bands).toHaveLength(2);
});

test("a group in focus shows what goes to each partner and comes back", async () => {
  render(<ChordChart label="Mail" links={links} />);
  const row = (name: string) => screen.getAllByRole("row").find((element) => element.querySelector("button")?.textContent === name)?.textContent;
  expect(row("B")).toBe("B3010");
  await userEvent.click(screen.getByRole("button", { name: "A" }));
  expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-pressed")).toBe("true");
  expect(row("A")).toBe("A1050");
  expect(row("B")).toBe("B1030");
  await userEvent.keyboard("{Escape}");
  await userEvent.unhover(screen.getByRole("button", { name: "A" }));
  expect(row("B")).toBe("B3010");
});

test("works with nothing and with its example", () => {
  render(<ChordChart label="Empty" links={[{ from: "A", to: "A", value: 3 }]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
  render(<Basic />);
  expect(screen.getByRole("button", { name: "GitHub" }).getAttribute("aria-pressed")).toBe("false");
});

test("groups of one kind share a color, and the kinds stand below", () => {
  const { container } = render(<ChordChart label="Mail" links={links} details={{ A: { kind: "Code" }, B: { kind: "Chat" }, C: { kind: "Code" } }} />);
  const tone = (name: string) => screen.getByRole("button", { name }).querySelector("span")!.className;
  expect(tone("A")).toBe(tone("C"));
  expect(tone("A")).not.toBe(tone("B"));
  expect([...container.querySelectorAll("li")].map((line) => line.textContent)).toEqual(["Code", "Chat"]);
});
