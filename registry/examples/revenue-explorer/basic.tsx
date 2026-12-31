import { RevenueExplorer } from "@/components/presets/revenue-explorer";
import type { RevenueRow, Step } from "@/components/presets/revenue-explorer-sums";

// Sample content: a software company that sells in five countries.
const periods = ["November 2026", "October 2026", "November 2025"];
const start: Step[] = [{ by: "Product", name: "Seats" }];

// How much each product, country and kind of customer brings in, and how it moved since the other two periods.
const products = [
  { name: "Seats", size: 1, moved: [1.02, 0.86] },
  { name: "Agent runs", size: 0.62, moved: [0.91, 0.48] },
  { name: "Hosting", size: 0.34, moved: [1.08, 1.01] },
  { name: "Training", size: 0.21, moved: [0.72, 0.4] },
];
const countries = [
  { name: "Germany", size: 1, moved: [0.97, 0.95] },
  { name: "Denmark", size: 0.58, moved: [1.1, 0.88] },
  { name: "France", size: 0.44, moved: [0.84, 0.7] },
  { name: "Netherlands", size: 0.31, moved: [1.05, 1.16] },
  { name: "Austria", size: 0.12, moved: [0.9, 1.02] },
];
const customers = [
  { name: "Software companies", size: 1, moved: [0.92, 0.8] },
  { name: "Agencies", size: 0.7, moved: [1.09, 1.13] },
  { name: "Startups", size: 0.52, moved: [0.88, 0.94] },
  { name: "Freelancers", size: 0.26, moved: [1.2, 0.6] },
];

const rows: RevenueRow[] = products.flatMap((product, p) =>
  countries.flatMap((country, c) =>
    customers.flatMap((customer, k) => {
      // Training is only in two countries, and freelancers do not book it.
      if (product.name === "Training" && (c > 1 || k === 3)) return [];
      const now = 6400 * product.size * country.size * customer.size * (1 + 0.45 * Math.sin(p * 2.1 + c * 1.3 + k * 2.7));
      return {
        from: { Product: product.name, Country: country.name, Customer: customer.name },
        amounts: [1, 0, 0].map((isNow, index) => Math.round(isNow ? now : now * product.moved[index - 1] * country.moved[index - 1] * customer.moved[index - 1])),
      };
    }),
  ),
);

export default function RevenueExplorerBasic() {
  return <RevenueExplorer rows={rows} periods={periods} start={start} />;
}
