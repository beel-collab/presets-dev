import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { ExpandingSelect } from "@/components/presets/expanding-select";
import Basic from "@/registry/examples/expanding-select/basic";
import Priority from "@/registry/examples/expanding-select/priority";

const options = [
  { value: "open", label: "Open" },
  { value: "done", label: "Done" },
];

test("the examples render", () => {
  for (const Example of [Basic, Priority]) render(<Example />).unmount();
});

test("the pill shows the choice, and a new one closes the list", async () => {
  const onValueChange = vi.fn();
  render(<ExpandingSelect aria-label="Status" options={options} onValueChange={onValueChange} />);
  const pill = screen.getByRole("combobox", { name: "Status" });
  expect(pill.textContent).toBe("Open");
  fireEvent.click(pill);
  const done = await screen.findByRole("option", { name: "Done" });
  fireEvent.keyDown(screen.getByRole("listbox"), { key: "ArrowDown" });
  fireEvent.click(done);
  await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  expect(onValueChange.mock.calls).toEqual([["done"]]);
  expect(pill.textContent).toBe("Done");
});

test("a form gets the value", () => {
  const { container } = render(
    <form>
      <ExpandingSelect aria-label="Status" name="status" options={options} defaultValue="done" />
    </form>,
  );
  expect(new FormData(container.querySelector("form")!).get("status")).toBe("done");
});
