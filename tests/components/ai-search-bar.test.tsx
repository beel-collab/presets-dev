import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { AiSearchBar } from "@/components/presets/ai-search-bar";
import Basic from "@/registry/examples/ai-search-bar/basic";
import Failed from "@/registry/examples/ai-search-bar/failed";

const results = [
  { id: "a", title: "Opening hours", href: "/hours", section: "Shop" },
  { id: "b", title: "Prices", href: "/prices" },
];
afterEach(() => vi.useRealTimers());

test("it searches after a short wait, or at once with Enter", () => {
  vi.useFakeTimers();
  const search = vi.fn();
  render(<AiSearchBar onSearch={search} />);
  const field = screen.getByRole("searchbox", { name: "Search" });
  fireEvent.change(field, { target: { value: "ho" } });
  fireEvent.change(field, { target: { value: "hours" } });
  expect(search).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(300));
  expect(search.mock.calls).toEqual([["hours"]]);
  fireEvent.change(field, { target: { value: "price" } });
  fireEvent.submit(field);
  act(() => vi.advanceTimersByTime(1000));
  expect(search.mock.calls).toEqual([["hours"], ["price"]]);
});

test("a number in the answer is a link to its page, and the page has the same number", () => {
  render(<AiSearchBar onSearch={() => {}} defaultValue="price" results={results} answer="It costs $4 [1]." sources={["b"]} />);
  expect(screen.getByRole("link", { name: "Source 1: Prices" }).getAttribute("href")).toBe("/prices");
  expect(screen.getByRole("link", { name: /^Prices.*Source 1/ })).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("Short answer: It costs $4.");
});

test("the arrow keys go into the pages and back", () => {
  render(<AiSearchBar onSearch={() => {}} defaultValue="hours" results={results} />);
  const field = screen.getByRole("searchbox");
  field.focus();
  fireEvent.keyDown(field, { key: "ArrowDown" });
  expect(document.activeElement).toBe(screen.getByRole("link", { name: /Opening hours/ }));
  fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" });
  expect(document.activeElement).toBe(field);
});

test("nothing found, and the examples", () => {
  render(<><AiSearchBar onSearch={() => {}} defaultValue="xyz" results={[]} /><Basic /><Failed /></>);
  expect(screen.getAllByText("Nothing found for “xyz”. Try other words.")).toHaveLength(2);
  expect(screen.getByText(/did not arrive/)).toBeTruthy();
});
