import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { UserMenu } from "@/components/presets/user-menu";
import Basic from "@/registry/examples/user-menu/basic";
import Compact from "@/registry/examples/user-menu/compact";

const user = { name: "Lena Hoff", email: "lena@presets.example" };
const links = [{ label: "Settings", href: "#settings" }];
async function openMenu() {
  fireEvent.click(screen.getByRole("button", { name: /Lena Hoff/ }));
  return screen.findByRole("menu");
}

test("the examples render", () => {
  for (const Example of [Basic, Compact]) render(<Example />).unmount();
});

test("shows who is signed in, links, and nothing that was not asked for", async () => {
  render(<UserMenu user={user} links={links} />);
  const menu = await openMenu();
  expect(menu.textContent).toContain("lena@presets.example");
  expect(screen.getByRole("menuitem", { name: "Settings" }).getAttribute("href")).toBe("#settings");
  expect(screen.queryByText("Sign out")).toBeNull();
  expect(screen.queryByText("Theme")).toBeNull();
});

test("changing the theme keeps the menu open", async () => {
  const onThemeChange = vi.fn();
  render(<UserMenu user={user} links={links} theme="light" onThemeChange={onThemeChange} />);
  await openMenu();
  expect(screen.getByRole("menuitemradio", { name: "Light" }).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Dark" }));
  expect(onThemeChange.mock.calls[0][0]).toBe("dark");
  expect(screen.getByRole("menu")).toBeTruthy();
});

test("stays open and says so when signing out fails", async () => {
  const onSignOut = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined);
  render(<UserMenu user={user} links={links} onSignOut={onSignOut} />);
  await openMenu();
  fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
  expect((await screen.findByRole("alert")).textContent).toContain("still signed in");
  fireEvent.click(screen.getByRole("menuitem", { name: "Sign out" }));
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
});

test("shows the plan as a link, and facts on the rows", async () => {
  render(<UserMenu user={user} links={[{ ...links[0], note: "12" }]} plan={{ name: "Team plan", href: "#plan", used: 0.5, detail: "5 of 10 seats" }} />);
  await openMenu();
  const plan = screen.getByRole("menuitem", { name: /Team plan/ });
  expect(plan.getAttribute("href")).toBe("#plan");
  expect(plan.textContent).toContain("5 of 10 seats");
  expect(screen.getByRole("menuitem", { name: /Settings/ }).textContent).toContain("12");
});

test("can be open from the start, and leaves the focus alone", async () => {
  render(<UserMenu user={user} links={links} defaultOpen />);
  expect(await screen.findByRole("menu")).toBeTruthy();
  await new Promise((done) => setTimeout(done, 50));
  expect(document.activeElement).toBe(document.body);
});
