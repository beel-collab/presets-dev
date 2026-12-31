import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { LayerView } from "@/components/presets/layer-view";
import Basic from "@/registry/examples/layer-view/basic";

afterEach(() => vi.restoreAllMocks());

test("all lines are a list in reading order, and the pictures are hidden and cannot be reached", () => {
  render(<Basic />);
  expect(screen.getAllByRole("heading", { level: 3 }).map((name) => name.textContent)).toEqual(["What is new", "The buttons", "The plan", "The photo", "The phone"]);
  expect(screen.getByText("First talk at 9:20").closest("[aria-hidden=true][inert]")).toBeTruthy();
});

test("the layers spread evenly around the middle", () => {
  const { container } = render(<LayerView title="App" layers={["a", "b", "c"].map((title) => ({ title, text: title, picture: title }))} />);
  expect([...container.querySelectorAll<HTMLElement>("[data-slot=layer-view-layer]")].map((layer) => layer.style.getPropertyValue("--up"))).toEqual(["1", "0", "-1"]);
});

test("scrolling shows one layer after the other, and closes at the end", async () => {
  vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList);
  const { container } = render(<LayerView title="App" layers={["a", "b"].map((title) => ({ title, text: title, picture: title }))} />);
  const section = container.querySelector<HTMLElement>("[data-slot=layer-view]")!;
  /** After scrolling so far, this step is shown. */
  async function at(part: number, step: number) {
    vi.spyOn(section, "getBoundingClientRect").mockReturnValue({ top: -part * 4000, height: 4000 + innerHeight } as DOMRect);
    act(() => void window.dispatchEvent(new Event("scroll")));
    await vi.waitFor(() => expect(Number(section.style.getPropertyValue("--p"))).toBeCloseTo(part, 2), { timeout: 4000 });
    const shown = () => [...container.querySelectorAll("[data-slot=layer-view-line], [data-slot=layer-view-hint]")].findIndex((line) => line.getAttribute("data-on") === "true");
    await vi.waitFor(() => expect(shown()).toBe(step));
  }
  await at(0, 2);
  await at(0.4, 0);
  await at(0.7, 1);
  await at(1, 3);
});

test("one layer works too", () => {
  render(<LayerView title="App" layers={[{ title: "All", text: "One", picture: null }]} />);
  expect(screen.getByRole("heading", { name: "All" })).toBeTruthy();
});
