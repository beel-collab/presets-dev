import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { WorkspaceSwitcher } from "@/components/presets/workspace-switcher";
import Basic from "@/registry/examples/workspace-switcher/basic";
import Many from "@/registry/examples/workspace-switcher/many";

const two = [{ id: "a", name: "Hoff Bakery", role: "Owner" }, { id: "b", name: "Weber Kitchens" }];
async function openList(name = /Hoff Bakery/) {
  fireEvent.click(screen.getByRole("button", { name }));
  return screen.findByRole("listbox");
}

test("the examples render", () => {
  for (const Example of [Basic, Many]) render(<Example />).unmount();
});

test("waits for the new one, then closes", async () => {
  let finish = () => {};
  const onValueChange = vi.fn(() => new Promise<void>((done) => (finish = done)));
  render(<WorkspaceSwitcher workspaces={two} defaultValue="a" onValueChange={onValueChange} />);
  await openList();
  expect(screen.getByRole("option", { name: /Hoff/ }).getAttribute("aria-selected")).toBe("true");
  fireEvent.click(screen.getByRole("option", { name: /Weber/ }));
  expect(onValueChange.mock.calls).toEqual([["b"]]);
  expect(screen.getByRole("listbox")).toBeTruthy();
  finish();
  await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  expect(screen.getByRole("button", { name: /Weber Kitchens/ })).toBeTruthy();
});

test("says so when it did not open, and stays where it was", async () => {
  render(<WorkspaceSwitcher workspaces={two} defaultValue="a" onValueChange={() => Promise.reject(new Error())} />);
  await openList();
  fireEvent.click(screen.getByRole("option", { name: /Weber/ }));
  expect((await screen.findByRole("alert")).textContent).toBe("Weber Kitchens did not open. You are still in Hoff Bakery.");
});

test("has a search field only when there are many", async () => {
  const many = Array.from({ length: 9 }, (_, index) => ({ id: String(index), name: `Shop ${index}` }));
  render(<WorkspaceSwitcher workspaces={many} />);
  await openList(/Shop 0/);
  fireEvent.change(screen.getByRole("combobox", { name: "Find a workspace" }), { target: { value: "shop 7" } });
  await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(1));
  expect(screen.getByRole("option", { name: /Shop 7/ })).toBeTruthy();
});

test("one workspace and nothing to add is only a name", () => {
  render(<WorkspaceSwitcher workspaces={two.slice(0, 1)} />);
  expect(screen.queryByRole("button")).toBeNull();
  expect(screen.getAllByText("Hoff Bakery").length).toBeGreaterThan(0);
});

test("shows what is new in the others, and a sign for it on the button", async () => {
  const { rerender } = render(<WorkspaceSwitcher workspaces={[{ ...two[0], unread: 4 }, two[1]]} defaultValue="a" />);
  expect(screen.queryByText(/New in another/)).toBeNull();
  rerender(<WorkspaceSwitcher workspaces={[two[0], { ...two[1], unread: 120 }]} defaultValue="a" />);
  expect(screen.getByText("New in another workspace")).toBeTruthy();
  await openList();
  expect(screen.getByRole("option", { name: /Weber/ }).textContent).toContain("99+ new");
});

test("can be open from the start, and leaves the focus alone", async () => {
  render(<WorkspaceSwitcher workspaces={two} defaultOpen />);
  expect(await screen.findByRole("listbox")).toBeTruthy();
  expect(document.activeElement).toBe(document.body);
  fireEvent.click(screen.getByRole("option", { name: /Weber/ }));
  await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
});
