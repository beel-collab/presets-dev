import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { RepeatFields } from "@/components/presets/repeat-fields";

let count = 0;

function Guests({ names = [] as string[], ...props }) {
  const [rows, setRows] = useState(names.map((name) => ({ id: name, name })));
  return (
    <RepeatFields label="Guests" rowLabel="Guest" rows={rows} onRowsChange={setRows} columns={[{ label: "Name" }]} newRow={() => ({ id: `new${count++}`, name: "" })} getName={(row) => row.name} {...props}>
      {(row, change) => (
        <Field>
          <FieldLabel>Name</FieldLabel>
          <Input value={row.name} onValueChange={(name) => change({ name })} />
        </Field>
      )}
    </RepeatFields>
  );
}

const values = () => screen.queryAllByRole<HTMLInputElement>("textbox").map((input) => input.value);
const button = (name: string) => screen.getByRole("button", { name });

test("a new row gets the focus, and max stops at the last one", () => {
  render(<Guests max={2} />);
  fireEvent.click(button("Add guest"));
  fireEvent.click(button("Add guest"));
  expect(document.activeElement).toBe(screen.getAllByRole("textbox")[1]);
  fireEvent.click(button("Add guest"));
  expect(values()).toEqual(["", ""]);
  expect(screen.getByRole("status").textContent).toContain("2 is the most");
});

test("after a row is removed the focus stays close, and Undo brings it back to its place", () => {
  render(<Guests names={["Lena", "Owen", "Paige"]} />);
  fireEvent.click(button("Remove Owen"));
  expect(values()).toEqual(["Lena", "Paige"]);
  expect(document.activeElement).toBe(button("Remove Paige"));
  fireEvent.click(button("Undo"));
  expect(values()).toEqual(["Lena", "Owen", "Paige"]);
  expect(document.activeElement).toBe(screen.getAllByRole("textbox")[1]);
});

test("Enter goes down, adds a row at the end, and sends the form from an empty last row", () => {
  render(<Guests names={["Lena", "Owen"]} />);
  const press = () => fireEvent.keyDown(document.activeElement!, { key: "Enter" });
  screen.getAllByRole("textbox")[0].focus();
  press();
  expect(document.activeElement).toBe(screen.getAllByRole("textbox")[1]);
  press();
  expect(values()).toEqual(["Lena", "Owen", ""]);
  // true means the page did not stop the key.
  expect(press()).toBe(true);
  expect(values()).toHaveLength(3);
});

test("rows move with the keyboard and keep what people typed", () => {
  render(<Guests names={["Lena", "Owen"]} sortable />);
  fireEvent.change(screen.getAllByRole("textbox")[0], { target: { value: "Lena Hoff" } });
  const handle = button("Move Lena Hoff");
  handle.focus();
  for (const key of [" ", "ArrowDown", " "]) fireEvent.keyDown(handle, { key });
  expect(values()).toEqual(["Owen", "Lena Hoff"]);
});

test("the last row that has to stay cannot be removed", () => {
  render(<Guests names={["Lena"]} min={1} />);
  fireEvent.click(button("Remove Lena"));
  expect(values()).toEqual(["Lena"]);
});
