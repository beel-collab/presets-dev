import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { RegionMap } from "@/components/presets/region-map";
import { europe } from "@/components/presets/region-map-europe";
import { nextRegion } from "@/components/presets/region-map-layout";
import { usa } from "@/components/presets/region-map-usa";
import { countries, states } from "@/registry/examples/region-map/sample";

const usual = { title: "Shops", map: "NW N\nS .", measures: [{ name: "Cups" }] };
const region = (code: string, name: string, cups: number) => ({ code, name, values: [cups] });
const regions = [region("NW", "North west", 10), region("N", "North", 200), region("S", "South", 3000)];
const row = (code: string) => document.querySelector<HTMLElement>(`[data-row="${code}"]`)?.getAttribute("aria-pressed");
const news = () => screen.getAllByRole("status").map(({ textContent }) => textContent).join("");

test("without numbers it shows the map in gray, and then the regions to start with are chosen", () => {
  const { rerender } = render(<RegionMap {...usual} />);
  expect(screen.getByText("Loading the numbers")).toBeTruthy();
  rerender(<RegionMap {...usual} regions={regions} picked={["S"]} />);
  expect(row("S")).toBe("true");
});

test("new numbers with fewer steps do not break a step that people chose", async () => {
  const { rerender } = render(<RegionMap {...usual} regions={regions} />);
  await userEvent.click(within(screen.getByRole("group", { name: "Scale" })).getAllByRole("button").at(-1)!);
  expect(news()).toContain("Only");
  rerender(<RegionMap {...usual} regions={regions.map((one) => ({ ...one, values: [5] }))} />);
  expect(news()).not.toContain("Only");
});

test("the list gives each region its place, and equal numbers share one", () => {
  render(<RegionMap {...usual} regions={[...regions, region("E", "East", 200)]} />);
  const places = [...document.querySelectorAll("[data-row]")].map((one) => one.textContent);
  expect(places).toEqual(["1SouthS3,000", "2EastE200", "2NorthN200", "4North westNW10"]);
});

test("an empty list says there are no numbers", () => {
  render(<RegionMap {...usual} regions={[]} />);
  expect(screen.getByText("No numbers yet")).toBeTruthy();
});

test("every state and country of the examples is on its map", () => {
  const codes = (list: { code: string }[]) => list.map(({ code }) => code).sort();
  expect(codes(usa.regions)).toEqual(codes(states));
  expect(codes(europe.regions)).toEqual(codes(countries));
});

test("the arrow keys go to the neighbor, and reach every region", () => {
  const go = (code: string, key: string) => nextRegion(usa.regions, usa.regions.find((one) => one.code === code)!, key)?.code;
  expect(go("CO", "ArrowLeft")).toBe("UT");
  expect(go("CO", "ArrowRight")).toBe("KS");
  for (const { regions } of [usa, europe]) {
    const reached = new Set([regions[0]]);
    for (const from of reached) for (const key of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) {
      const next = nextRegion(regions, from, key);
      if (next) reached.add(next);
    }
    expect(regions.filter((one) => !reached.has(one)).map(({ code }) => code)).toEqual([]);
  }
});

test("a state on the real map is chosen with the mouse and with the keys", async () => {
  render(<RegionMap title="Customers" map={usa} measures={[{ name: "Customers" }]} regions={states} />);
  const state = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}, `) });
  await userEvent.click(state("Texas"));
  expect(row("TX")).toBe("true");
  state("Utah").focus();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  expect(row("CO")).toBe("true");
  expect(state("Colorado").getAttribute("aria-pressed")).toBe("true");
});
