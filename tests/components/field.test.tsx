import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Field, FieldLabel } from "@/components/presets/field";
import { Input } from "@/components/presets/input";

test("the note is part of the label, and the label names the input", () => {
  render(
    <Field>
      <FieldLabel note="Optional">Phone</FieldLabel>
      <Input />
    </Field>,
  );
  expect(screen.getByRole("textbox", { name: /^Phone ?Optional$/ })).toBeTruthy();
});
