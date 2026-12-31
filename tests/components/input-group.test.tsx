import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Button } from "@/components/presets/button";
import { Field, FieldError, FieldLabel, Form } from "@/components/presets/field";
import { Input } from "@/components/presets/input";
import { InputGroup, InputGroupSelect, InputGroupText } from "@/components/presets/input-group";

function describedBy(element: HTMLElement) {
  return (element.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent);
}

test("the label and the fixed text belong to the input, and the list keeps its own name", () => {
  render(
    <Field name="weight" invalid>
      <FieldLabel>Weight</FieldLabel>
      <InputGroup>
        <InputGroupText id="about">about</InputGroupText>
        <Input aria-describedby="about" />
        <InputGroupSelect label="Unit" items={["kg", "lb"]} />
      </InputGroup>
      <FieldError match>Too heavy.</FieldError>
    </Field>,
  );
  const input = screen.getByRole("textbox", { name: "Weight" });
  expect(describedBy(input)).toEqual(expect.arrayContaining(["about", "Too heavy."]));
  expect(input.getAttribute("aria-invalid")).toBe("true");
  const list = screen.getByRole("combobox", { name: "Unit" });
  expect(list.textContent).toBe("kg");
  expect(list.getAttribute("aria-invalid")).not.toBe("true");
});

test("the form gets the text and the choice under their own names", async () => {
  const save = vi.fn();
  render(
    <Form onFormSubmit={save}>
      <Field name="weight">
        <InputGroup>
          <Input aria-label="Weight" defaultValue="31.5" />
          <InputGroupSelect label="Unit" name="unit" items={["kg", "lb"]} defaultValue="lb" />
          <Button type="submit">Save</Button>
        </InputGroup>
      </Field>
    </Form>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Save" }));
  expect(save.mock.calls[0][0]).toEqual({ weight: "31.5", unit: "lb" });
});

test("a Field that is disabled later also blocks the list", async () => {
  const form = (disabled: boolean) => (
    <Field disabled={disabled}>
      <InputGroup>
        <Input aria-label="Size" />
        <InputGroupSelect label="Unit" items={["MB"]} />
      </InputGroup>
    </Field>
  );
  const { rerender } = render(form(false));
  expect(screen.getByRole("combobox").hasAttribute("data-disabled")).toBe(false);
  rerender(form(true));
  expect(screen.getByRole<HTMLInputElement>("textbox").disabled).toBe(true);
  await waitFor(() => expect(screen.getByRole("combobox").hasAttribute("data-disabled")).toBe(true));
});

test("pressing the fixed text goes to the input next to it", () => {
  render(
    <InputGroup>
      <InputGroupText>from</InputGroupText>
      <Input aria-label="From" />
      <InputGroupText>to</InputGroupText>
      <Input aria-label="To" />
      <InputGroupText>cm</InputGroupText>
    </InputGroup>,
  );
  fireEvent.mouseDown(screen.getByText("from"));
  expect(document.activeElement).toBe(screen.getByLabelText("From"));
  fireEvent.mouseDown(screen.getByText("cm"));
  expect(document.activeElement).toBe(screen.getByLabelText("To"));
});
