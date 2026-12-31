import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { RevenueExplorer } from "@/components/presets/revenue-explorer";
import type { RevenueRow } from "@/components/presets/revenue-explorer-sums";

const row = (Product: string, Country: string, amount: number): RevenueRow => ({ from: { Product, Country }, amounts: [amount, 50] });
const rows = [row("Vases", "Denmark", 100), row("Vases", "France", 60), row("Tiles", "Denmark", 30)];
const periods = ["December", "November"];
const place = () => document.querySelector("[aria-current=page]")?.textContent;

test("opens a part and goes back", async () => {
  render(<RevenueExplorer rows={rows} periods={periods} />);
  expect(place()).toBe("All revenue");
  await userEvent.click(document.querySelector("button[data-part=Vases]")!);
  expect(place()).toBe("Vases");
  await userEvent.keyboard("{Escape}");
  expect(place()).toBe("All revenue");
});

test("the part to start with is open, also when it comes after loading", () => {
  const { rerender } = render(<RevenueExplorer />);
  expect(screen.getByText("Loading the revenue")).toBeTruthy();
  rerender(<RevenueExplorer rows={rows} periods={periods} start={[{ by: "Product", name: "Tiles" }]} />);
  expect(place()).toBe("Tiles");
});

test("a start that uses every split does not break it", () => {
  render(
    <RevenueExplorer
      rows={rows}
      periods={periods}
      start={[
        { by: "Product", name: "Vases" },
        { by: "Country", name: "France" },
      ]}
    />,
  );
  expect(place()).toBe("Vases");
});
