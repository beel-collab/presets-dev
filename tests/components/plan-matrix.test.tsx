import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import Basic from "@/registry/examples/plan-matrix/basic";
import Choose from "@/registry/examples/plan-matrix/choose";

const isFolded = (text: string) => screen.getByText(text).closest("tr")?.hasAttribute("data-folded");

test("the switch hides features that are the same in all plans", () => {
  render(<Basic />);
  fireEvent.click(screen.getByRole("switch", { name: "Only differences" }));
  expect(isFolded("Time tracking")).toBe(true);
  expect(isFolded("Budgets")).toBe(false);
  expect(screen.getByRole("status").textContent).toContain("hidden");
});

test("a group closes and says how many features it has", () => {
  render(<Basic />);
  const group = screen.getByRole("button", { name: "Clients" });
  fireEvent.click(group);
  expect(group.getAttribute("aria-expanded")).toBe("false");
  expect(group.textContent).toBe("Clients3");
  expect(isFolded("Client pages")).toBe(true);
  expect(isFolded("Active projects")).toBe(false);
});

test("the count of a closed group follows the switch", () => {
  render(<Choose />);
  expect(screen.getByRole("button", { name: /Clients/ }).textContent).toBe("Clients3");
  fireEvent.click(screen.getByRole("switch"));
  expect(screen.getByRole("button", { name: /Clients/ }).textContent).toBe("Clients1");
  expect(isFolded("Time tracking")).toBe(true);
});

test("checks and dashes have words", () => {
  render(<Basic />);
  const cells = [...(screen.getByText("Budgets").closest("tr")?.querySelectorAll("td") ?? [])];
  expect(cells.map((cell) => cell.textContent)).toEqual(["No", "Yes", "Yes"]);
});
