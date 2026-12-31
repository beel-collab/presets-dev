import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { Retention } from "@/components/presets/retention";

const groups = [
  { month: "2026-10", people: [200, 150, 120] },
  { month: "2026-11", people: [100, 80] },
  { month: "2026-12", people: [50] },
];

test("shows the months it gets", () => {
  const { container } = render(<Retention groups={groups} />);
  expect(container.querySelector("table")?.textContent).toContain("75%");
});

test("without months it shows gray shapes, and an empty list says there is nothing", () => {
  const { rerender, container } = render(<Retention />);
  expect(container.querySelector("[aria-busy=true]")).toBeTruthy();
  rerender(<Retention groups={[]} />);
  expect(container.querySelector("[aria-busy=true]")).toBeNull();
  expect(container.querySelector("table")).toBeNull();
});

test("a month without any count does not break it", () => {
  const { container } = render(<Retention groups={[...groups, { month: "2027-01", people: [] }]} />);
  expect(container.textContent).not.toContain("NaN");
});
