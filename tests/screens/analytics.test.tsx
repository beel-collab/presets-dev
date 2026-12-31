import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Analytics } from "@/components/presets/analytics";
import { longest, makeReport, type Query, type Visit } from "@/components/presets/analytics-report";

const visit = (country: string, ago: number): Visit => ({ ago, source: "Search", country, device: "Phone", time: "Evening", pages: ["/"], bought: [] });
const visits = [visit("Norway", 1), visit("Norway", 2), visit("Sweden", 3)];
const answer = async (query: Query) => makeReport(visits, query, longest);
const usual = { site: "Lamps", newestDay: "2026-12-20" };
const row = (name: string) => screen.findByRole("button", { name: new RegExp(`^${name}`) });

test("asks for what people chose, and shows it", async () => {
  const load = vi.fn(answer);
  render(<Analytics {...usual} load={load} />);
  await userEvent.click(await row("Norway"));
  expect(load).toHaveBeenLastCalledWith({ range: 28, filters: { country: ["Norway"] } });
  expect((await row("Norway")).getAttribute("aria-pressed")).toBe("true");
});

test("says when the numbers did not load, also when load throws at once", async () => {
  const load = vi.fn(answer).mockImplementationOnce(() => {
    throw new Error("no");
  });
  render(<Analytics {...usual} load={load} />);
  await userEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await row("Norway")).toBeTruthy();
});

test("a new load function on every render does not ask again", async () => {
  const load = vi.fn(() => new Promise<never>(() => {}));
  const page = () => <Analytics {...usual} load={() => load()} />;
  const { rerender } = render(page());
  rerender(page());
  rerender(page());
  await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
});

test("the bar of a row ends before its number", async () => {
  render(<Analytics {...usual} load={answer} />);
  const [bar, number] = (await row("/")).children;
  expect(number.textContent).toBe("3");
  expect(bar.querySelector("[style*=clip-path]")).toBeTruthy();
});

const mixed: Visit[] = [
  { ...visit("Norway", 1), pages: ["/", "Pricing"] },
  { ...visit("Norway", 2), pages: ["/", "Pricing", "Cart"], time: "Morning", source: "Newsletter" },
  { ...visit("Sweden", 3), bought: [{ name: "Lamp", amount: 4900 }] },
  visit("Sweden", 9),
];

test("an order counts for every step before it", () => {
  const { steps } = makeReport(mixed, { range: 28, filters: {} }, longest);
  expect(steps.map(({ visits }) => visits)).toEqual([4, 3, 2, 1]);
});

test("sources ignore their own filter, and times theirs", () => {
  const { sources, times, days } = makeReport(mixed, { range: 28, filters: { source: ["Newsletter"] } }, longest);
  expect(sources.map(({ name }) => name).sort()).toEqual(["Newsletter", "Search"]);
  expect(times.map(({ name }) => name)).toEqual(["Morning"]);
  expect(days.reduce((sum, { visits }) => sum + visits, 0)).toBe(1);
  const byTime = makeReport(mixed, { range: 28, filters: { time: ["Morning"] } }, longest);
  expect(byTime.times.map(({ name }) => name).sort()).toEqual(["Evening", "Morning"]);
});

test("days with the same weekday share a column", () => {
  const { times } = makeReport([visit("Norway", 2), visit("Norway", 9)], { range: 28, filters: {} }, longest);
  expect(times[0].weekdays[2].visits).toBe(2);
});

test("a name in every kind of chart filters the page", async () => {
  const load = vi.fn(async (query: Query) => makeReport(mixed, query, longest));
  render(<Analytics {...usual} load={load} />);
  for (const name of ["Newsletter", "Phone", "Norway", "Morning"]) await userEvent.click(await row(name));
  expect(load).toHaveBeenLastCalledWith({ range: 28, filters: { source: ["Newsletter"], device: ["Phone"], country: ["Norway"], time: ["Morning"] } });
});

test("a source keeps its color when the others grow", async () => {
  const load = async (query: Query) => makeReport(query.filters.country ? mixed.filter(({ source }) => source === "Newsletter") : mixed, query, longest);
  render(<Analytics {...usual} load={load} />);
  const color = async () => (await row("Newsletter")).firstElementChild?.className;
  const before = await color();
  await userEvent.click(await row("Norway"));
  await waitFor(() => expect(screen.queryByRole("button", { name: /^Search/ })).toBeTruthy());
  expect(await color()).toBe(before);
});

test("more than five sources: the small ones open as a list", async () => {
  const many = ["A", "B", "C", "D", "E", "F", "G"].flatMap((source, index) => Array.from({ length: 9 - index }, () => ({ ...visit("Norway", 1), source })));
  render(<Analytics {...usual} load={async (query) => makeReport(many, query, longest)} />);
  await userEvent.click(await screen.findByRole("button", { name: "2 others" }));
  expect(await screen.findByRole("dialog", { name: "Where visits come from" })).toBeTruthy();
});
