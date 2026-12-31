import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { type RevenueAccount, RevenueChanges } from "@/components/presets/revenue-changes";

const months = ["2026-10", "2026-11", "2026-12"];
const accounts: RevenueAccount[] = [
  { name: "City Library", amounts: [100, 100, 100] },
  { name: "Autumn Fair", amounts: [0, 40, 40] },
  { name: "Winter Fair", amounts: [0, 0, 70] },
];

test("without data it shows gray shapes, and then opens on the newest month", () => {
  const { rerender, container } = render(<RevenueChanges />);
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(<RevenueChanges months={months} accounts={accounts} />);
  expect(container.textContent).toContain("Winter Fair");
  expect(container.textContent).not.toContain("Autumn Fair");
});

test("no accounts and failed loading each say so", () => {
  const { rerender } = render(<RevenueChanges months={months} accounts={[]} />);
  expect(screen.queryByText("City Library")).toBeNull();
  rerender(<RevenueChanges failed onRetry={() => {}} />);
  expect(screen.getByRole("button", { name: "Try again" })).toBeTruthy();
});
