import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { TabBar } from "@/components/presets/tab-bar";

const icon = <svg aria-hidden="true" />;

test("every place has a name, and the open one is marked", async () => {
  const onValueChange = vi.fn();
  render(<TabBar value="b" onValueChange={onValueChange} items={[{ value: "a", label: "Home", icon }, { value: "b", label: "Chat", icon, count: 120 }]} />);
  expect(screen.getByRole("button", { current: "page" }).textContent).toContain("Chat");
  expect(screen.getByRole("button", { name: /Chat.*120 new/ })).toBeTruthy();
  await userEvent.click(screen.getByRole("button", { name: "Home" }));
  expect(onValueChange).toHaveBeenCalledExactlyOnceWith("a");
});

test("places with an address are links", () => {
  render(<TabBar value="a" items={[{ value: "a", label: "Home", icon, href: "/home" }, { value: "b", label: "Me", icon, href: "/me" }]} />);
  expect(screen.getByRole("link", { name: "Me" }).getAttribute("href")).toBe("/me");
  expect(screen.getByRole("link", { current: "page" }).textContent).toBe("Home");
});
