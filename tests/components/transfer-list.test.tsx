import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { TransferList, type TransferListProps } from "@/components/presets/transfer-list";

const items = ["Name", "Email", "Phone", "City", "Country"].map((label) => ({ value: label, label, disabled: label === "Name" }));

function show(props: Partial<TransferListProps> = {}) {
  const onValueChange = vi.fn();
  const { container } = render(
    <form>
      <TransferList label="All" chosenLabel="Chosen" name="columns" items={items} defaultValue={["Name", "Phone"]} onValueChange={onValueChange} {...props} />
    </form>,
  );
  return { onValueChange, sent: () => new FormData(container.querySelector("form")!).getAll("columns") };
}

const chosen = () => within(screen.getByRole("list", { name: "Chosen" })).getAllByRole("listitem").map((row) => row.textContent);

test("a new choice goes to the end, and the form gets the order", () => {
  const { onValueChange, sent } = show();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "email" } });
  fireEvent.click(screen.getByRole("option", { name: "Email" }));
  expect(screen.getByRole<HTMLInputElement>("combobox").value).toBe("email");
  expect(onValueChange).toHaveBeenLastCalledWith(["Name", "Phone", "Email"]);
  expect(chosen()).toEqual(["Name", "Phone", "Email"]);
  expect(sent()).toEqual(["Name", "Phone", "Email"]);
});

test("adding all takes only what matches the search", () => {
  const { onValueChange } = show({ max: 4 });
  expect(screen.queryByRole("button", { name: "Add all" })).toBeNull();
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "c" } });
  expect(screen.getAllByRole("option").map((row) => row.textContent)).toEqual(["City", "Country"]);
  fireEvent.click(screen.getByRole("button", { name: "Add 2 matches" }));
  expect(onValueChange).toHaveBeenLastCalledWith(["Name", "Phone", "City", "Country"]);
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "" } });
  expect(screen.getByRole("option", { name: "Email" }).getAttribute("aria-disabled")).toBe("true");
});

test("a disabled item stays when everything is cleared, and has no remove button", () => {
  const { onValueChange } = show();
  expect(screen.queryByRole("button", { name: "Remove Name" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(onValueChange).toHaveBeenLastCalledWith(["Name"]);
});

test("after a removal the focus goes to the next row, and to the search when none are left", () => {
  show({ defaultValue: ["Phone", "City"] });
  fireEvent.click(screen.getByRole("button", { name: "Remove Phone" }));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Remove City" }));
  fireEvent.click(document.activeElement!);
  expect(document.activeElement).toBe(screen.getByRole("combobox"));
});

test("Escape clears the search and never what was chosen", () => {
  const { onValueChange } = show();
  const search = screen.getByRole<HTMLInputElement>("combobox");
  fireEvent.change(search, { target: { value: "city" } });
  fireEvent.keyDown(search, { key: "Escape" });
  fireEvent.keyDown(search, { key: "Escape" });
  expect(search.value).toBe("");
  expect(onValueChange).not.toHaveBeenCalled();
});
