import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Treemap } from "@/components/presets/treemap";

const data = [
  { label: "Videos", parts: [{ label: "Talks", value: 60 }, { label: "Demos", value: 39 }, { label: "A very small part with a long name", value: 1 }] },
  { label: "Mail", value: 100 },
];
const inside = (name: string) => document.querySelector(`[data-inside="${name}"]`)!;

test("names the parts inside a part, and leaves out a name that does not fit", () => {
  render(<Treemap label="Storage" data={data} />);
  expect(screen.getByText("Talks").parentElement!.textContent).toBe("Talks60");
  expect(screen.queryByText("A very small part with a long name")).toBeNull();
  expect(screen.getByRole("button", { name: "Videos 100, 50%, 3 parts inside" })).toBeTruthy();
});

test("the number box has the name of the small part inside", () => {
  render(<Treemap label="Storage" data={data} />);
  fireEvent.pointerEnter(screen.getByRole("button", { name: /^Videos/ }));
  fireEvent.pointerEnter(inside("A very small part with a long name"));
  expect(screen.getByText("Videos, A very small part with a long name", { selector: "p" })).toBeTruthy();
});
