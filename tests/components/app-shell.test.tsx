import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { AppShell } from "@/components/presets/app-shell";

const side = (
  <nav aria-label="Main">
    <a href="#boats">Boats</a>
    <button>More</button>
  </nav>
);

test("the menu holds the side, and closes when a link is followed", async () => {
  render(<AppShell brand="Own Boats" side={side}>Page</AppShell>);
  await userEvent.click(screen.getByRole("button", { name: "Menu" }));
  const menu = await screen.findByRole("dialog", { name: "Menu" });
  expect(menu.textContent).toContain("Own Boats");
  await userEvent.click(menu.querySelector("button")!);
  expect(screen.getByRole("dialog")).toBe(menu);
  await userEvent.click(menu.querySelector("a[href='#boats']")!);
  await vi.waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

test("has one main part, and a link that skips to it", () => {
  render(<AppShell brand="Own Boats" side={side} top={<input aria-label="Search" />}>Page</AppShell>);
  const skip = screen.getByRole("link", { name: "Skip to content" });
  expect(document.querySelector(skip.getAttribute("href")!)).toBe(screen.getByRole("main"));
  expect(screen.getAllByRole("textbox")).toHaveLength(1);
});
