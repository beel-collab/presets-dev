import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { LineChart } from "@/components/presets/line-chart";

test("the newest point always has its name on the scale", () => {
  for (const length of [2, 7, 8, 11, 12, 30, 365]) {
    const { container, unmount } = render(<LineChart label="Visits" data={Array.from({ length }, (_, index) => ({ label: `Day ${index + 1}`, value: index }))} />);
    const names = [...container.querySelectorAll<HTMLElement>(".top-full span")];
    expect(names.at(-1)!.textContent).toBe(`Day ${length}`);
    expect(names.at(-1)!.className).not.toContain("hidden");
    expect(names.length).toBeLessThanOrEqual(8);
    unmount();
  }
});
