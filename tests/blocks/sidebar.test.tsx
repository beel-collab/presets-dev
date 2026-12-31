import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { SidebarLayout } from "@/components/presets/sidebar";

const usual = { current: "#a", company: "Own Boats", links: [{ label: "Boats", href: "#a", icon: "M4 5h16" }], user: { name: "Kit Moss", email: "kit@own.example" } };
const openMenu = () => userEvent.click(screen.getAllByRole("button", { name: /Kit Moss/ })[0]);

test("signs out once, and closes the menu after the server did", async () => {
  let finish = () => {};
  const onSignOut = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
  render(<SidebarLayout {...usual} onSignOut={onSignOut}>Page</SidebarLayout>);
  await openMenu();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));
  await userEvent.click(screen.getByRole("menuitem", { name: "Signing out" }));
  expect(onSignOut).toHaveBeenCalledOnce();
  finish();
  await vi.waitFor(() => expect(screen.queryByRole("menuitem")).toBeNull());
});

test("says when signing out did not work", async () => {
  render(
    <SidebarLayout
      {...usual}
      onSignOut={() => {
        throw new Error("no");
      }}
    >
      Page
    </SidebarLayout>,
  );
  await openMenu();
  await userEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/still signed in/);
});

test("without onSignOut there is no button that does nothing", async () => {
  const { rerender } = render(<SidebarLayout {...usual}>Page</SidebarLayout>);
  expect(screen.queryByRole("button", { name: /Kit Moss/ })).toBeNull();
  rerender(<SidebarLayout {...usual} accountLinks={[{ label: "Profile", href: "/me" }]}>Page</SidebarLayout>);
  await openMenu();
  expect((await screen.findByRole("menuitem", { name: "Profile" })).getAttribute("href")).toBe("/me");
  expect(screen.queryByRole("menuitem", { name: "Sign out" })).toBeNull();
});

test("puts links in groups, shows what waits, and keeps some links at the bottom", () => {
  const icon = "M4 5h16";
  render(
    <SidebarLayout
      {...usual}
      links={[...usual.links, { label: "Orders", href: "#o", icon, group: "Sales", count: 4 }, { label: "Crates", href: "#c", icon, group: "Stock", count: 0 }, { label: "Deals", href: "#d", icon, group: "Sales" }]}
      bottomLinks={[{ label: "Help", href: "#h", icon }]}
    >
      Page
    </SidebarLayout>,
  );
  const names = (list: HTMLElement) => within(list).getAllByRole("link").map((link) => link.textContent);
  expect(names(screen.getByRole("list", { name: "Sales" }))).toEqual(["Orders4", "Deals"]);
  expect(names(screen.getByRole("list", { name: "Stock" }))).toEqual(["Crates"]);
  expect(names(screen.getAllByRole("list").at(-1)!)).toEqual(["Help"]);
  expect(screen.getByRole("link", { current: "page" }).textContent).toBe("Boats");
});
