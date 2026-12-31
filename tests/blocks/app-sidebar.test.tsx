import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AppSidebar } from "@/components/presets/app-sidebar";

const project = (id: string, label: string) => ({ id, label, href: `#${id}`, done: 0.5 });
const usual = {
  current: "#boats",
  user: { name: "Kit Moss", email: "kit@own.example" },
  pages: [{ label: "Boats", href: "#boats", icon: "M4 5h16" }],
  workspaces: [{ id: "own", name: "Own Boats", favorites: [], projects: [project("a", "Alder"), project("b", "Birch")] }],
};
const star = (name: string) => screen.getAllByRole("button", { name: `${name} in favorites` })[0];

test("saves the favorites in their new order, one after the other", async () => {
  const finish: (() => void)[] = [];
  const onSaveFavorites = vi.fn(() => new Promise<void>((resolve) => finish.push(resolve)));
  render(<AppSidebar {...usual} onSaveFavorites={onSaveFavorites}>Page</AppSidebar>);
  await userEvent.click(star("Birch"));
  await userEvent.click(star("Alder"));
  expect(onSaveFavorites.mock.calls).toEqual([["own", ["b"]]]);
  finish[0]();
  await vi.waitFor(() => expect(onSaveFavorites).toHaveBeenLastCalledWith("own", ["b", "a"]));
});

test("says when favorites were not saved, keeps them, and tries again", async () => {
  const onSaveFavorites = vi.fn().mockRejectedValueOnce(new Error("no")).mockResolvedValue(undefined);
  render(<AppSidebar {...usual} onSaveFavorites={onSaveFavorites}>Page</AppSidebar>);
  await userEvent.click(star("Birch"));
  expect((await screen.findByRole("alert")).textContent).toMatch(/not saved/);
  expect(star("Birch").getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  await vi.waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  expect(onSaveFavorites).toHaveBeenLastCalledWith("own", ["b"]);
});

test("without onSaveFavorites there are no stars, and no workspace does not break it", () => {
  const { rerender } = render(<AppSidebar {...usual}>Page</AppSidebar>);
  expect(screen.queryByRole("button", { name: /in favorites/ })).toBeNull();
  rerender(<AppSidebar {...usual} workspaces={[]} key="none">Page</AppSidebar>);
  expect(screen.getAllByText("No workspace yet").length).toBeGreaterThan(0);
});
