import { fireEvent, render } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { DatePicker } from "@/components/presets/date-picker";
import { TimePicker } from "@/components/presets/time-picker";

test.each([
  ["date", (change: () => void) => <DatePicker name="f" defaultValue="2026-03-05" onValueChange={change} />, "2026-03-05"],
  ["time", (change: () => void) => <TimePicker name="f" defaultValue="09:30" onValueChange={change} />, "09:30"],
])("Escape after a %s nobody can read brings the last one back", (_, draw, value) => {
  const change = vi.fn();
  const { container } = render(<form>{draw(change)}</form>);
  const input = container.querySelector<HTMLInputElement>("input:not([type=hidden]):not([aria-hidden=true])")!;
  const written = input.value;
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: "hello" } });
  fireEvent.keyDown(input, { key: "Enter" });
  expect(change).toHaveBeenLastCalledWith(null);
  fireEvent.keyDown(input, { key: "Escape" });
  expect(change).toHaveBeenLastCalledWith(value);
  expect(input.value).toBe(written);
});
