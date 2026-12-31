import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TopBar } from "@/components/presets/top-bar";

const user = { name: "Kit Moss", email: "kit@own.example" };

test("the account menu signs out, and says when it did not work", async () => {
  const onSignOut = vi.fn(() => Promise.reject(new Error("no")));
  render(<TopBar current="#a" company="Own Boats" pages={[{ label: "Boats", href: "#a", icon: "M4 5h16" }]} user={user} onSignOut={onSignOut}>Page</TopBar>);
  await userEvent.click(screen.getByRole("button", { name: /Account of/ }));
  await userEvent.click(await screen.findByRole("menuitem", { name: "Sign out" }));
  expect((await screen.findByRole("alert")).textContent).toMatch(/still signed in/);
  expect(onSignOut).toHaveBeenCalledOnce();
});

test("no pages yet do not break it", () => {
  render(<TopBar current="#a" company="Own Boats" pages={[]} user={user}>Page</TopBar>);
  expect(screen.getByText("Own Boats")).toBeTruthy();
});
