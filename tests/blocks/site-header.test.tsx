import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { SiteHeader } from "@/components/presets/site-header";

const links = [{ label: "Repairs", href: "/repairs" }, { label: "Find us", href: "/#find-us" }];
const menu = () => screen.getByRole("button", { name: "Menu" });

test("shows your name, links and button, and marks the open page", () => {
  render(<SiteHeader company="Yard Bikes" homeHref="/" links={links} action={{ label: "Book a check", href: "/book" }} current="/repairs" />);
  expect(screen.getByRole("link", { name: "Yard Bikes" }).getAttribute("href")).toBe("/");
  expect(screen.getByRole("link", { name: "Book a check" }).getAttribute("href")).toBe("/book");
  expect(screen.getAllByRole("link", { current: "page" }).every((link) => link.textContent === "Repairs")).toBe(true);
  expect(screen.queryByText("Presets")).toBeNull();
});

test("a logo takes the place of the name, and without an action there is no button", () => {
  render(<SiteHeader logo={<img src="/yard.svg" alt="Yard Bikes home" />} company="Yard Bikes" links={links} />);
  expect(screen.getByRole("link", { name: "Yard Bikes home" })).toBeTruthy();
  expect(screen.queryByText("Yard Bikes")).toBeNull();
  expect(new Set(screen.getAllByRole("link").map((link) => link.getAttribute("href")))).toEqual(new Set(["/", "/repairs", "/#find-us"]));
});

test("the phone menu has the same links, and Escape closes it", async () => {
  render(<SiteHeader links={links} />);
  await userEvent.click(menu());
  const panel = document.getElementById(menu().getAttribute("aria-controls") ?? "") as HTMLElement;
  expect(panel.hidden).toBe(false);
  expect(within(panel).getAllByRole("link").map((link) => link.textContent)).toEqual(["Repairs", "Find us"]);
  await userEvent.keyboard("{Escape}");
  expect(panel.hidden).toBe(true);
  expect(document.activeElement).toBe(menu());
});

test("takes another ground", () => {
  render(<SiteHeader links={links} className="on-brand bg-background" />);
  const { classList } = screen.getByRole("banner");
  expect(classList.contains("on-brand")).toBe(true);
  expect(classList.contains("bg-background/90")).toBe(false);
});
