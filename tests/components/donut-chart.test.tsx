import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DonutChart } from "@/components/presets/donut-chart";

test("each part shows its name, share and amount", () => {
  render(<DonutChart label="Costs" data={[{ label: "Wages", value: 750 }, { label: "Rent", value: 250 }]} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />);
  // Once around the ring, and once in the list for narrow places.
  const rows = screen.getAllByText("Wages", { selector: "span" }).map((name) => name.parentElement!.textContent);
  expect(rows).toEqual(["Wages75%$750", "Wages$75075%"]);
});
