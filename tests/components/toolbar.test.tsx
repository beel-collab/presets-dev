import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { Toolbar } from "@/components/presets/toolbar";
import Basic from "@/registry/examples/toolbar/basic";
import Narrow from "@/registry/examples/toolbar/narrow";
import Upright from "@/registry/examples/toolbar/upright";

/** Every tool is 40 wide, and the bar has this much room. */
function room(width: number) {
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(40);
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(width);
}
afterEach(() => vi.restoreAllMocks());

const tools = (names: string[], keep = "") => names.map((label) => ({ id: label, label, icon: <svg />, keep: label === keep, active: label === "B" ? true : undefined, onSelect: vi.fn() }));

test("what does not fit goes into the menu, from the end, and a kept tool stays", async () => {
  room(150);
  const own = tools(["A", "B", "C", "D", "E"], "E");
  render(<Toolbar aria-label="Tools" groups={[{ label: "All", tools: own }]} />);
  expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual(["A", "E", "More tools, B"]);
  await userEvent.click(screen.getByRole("button", { name: /More tools/ }));
  expect((await screen.findByRole("menuitemcheckbox", { name: "B" })).getAttribute("aria-checked")).toBe("true");
  await userEvent.click(screen.getByRole("menuitem", { name: "D" }));
  expect(own[3].onSelect).toHaveBeenCalled();
});

test("with enough room there is no menu, and arrow keys go through the tools", async () => {
  room(1000);
  const user = userEvent.setup();
  render(<Toolbar aria-label="Tools" groups={[{ label: "One", tools: tools(["A", "B"]) }, { label: "Two", tools: tools(["C"]) }]} />);
  expect(screen.queryByRole("button", { name: /More/ })).toBeNull();
  await user.tab();
  await user.keyboard("{ArrowRight}{ArrowRight}");
  expect(document.activeElement?.getAttribute("aria-label")).toBe("C");
});

test("the tools of the board work", async () => {
  room(1000);
  render(<Basic />);
  await userEvent.click(screen.getByRole("button", { name: "Delete" }));
  expect(screen.queryByText("Ask Owen about the rate limit")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(screen.getByText("Ask Owen about the rate limit")).toBeTruthy();
});

test("the other examples render", () => {
  render(<Narrow />);
  render(<Upright />);
  expect(screen.getAllByRole("toolbar")).toHaveLength(2);
});
